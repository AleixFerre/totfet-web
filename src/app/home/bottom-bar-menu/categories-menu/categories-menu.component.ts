import { AsyncPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MessageService } from '@openng/optimus-ui/api';
import { ButtonModule } from '@openng/optimus-ui/button';
import { DialogService } from '@openng/optimus-ui/dynamicdialog';
import { InputTextModule } from '@openng/optimus-ui/inputtext';
import { ToggleSwitchModule } from '@openng/optimus-ui/toggleswitch';
import { filter, switchMap } from 'rxjs';
import { ListsService } from '../../../lists/lists.service';
import { IconComponent } from '../../../shared/icon/icon.component';
import { DeleteItemComponent } from '../../../shared/popup/delete-item/delete-item.component';
import {
  CATEGORY_NAME_MAX_LENGTH,
  Category,
} from '../../items-list/category.model';
import { ItemsListService } from '../../items-list/items-list.service';
import { CategoryLook, LookOptionsComponent } from './look-options/look-options.component';
import { BackDialogService } from '../../../shared/back/back-dialog.service';

@Component({
    selector: 'app-categories-menu',
    imports: [
        AsyncPipe,
        FormsModule,
        ButtonModule,
        InputTextModule,
        ToggleSwitchModule,
        IconComponent,
        LookOptionsComponent,
    ],
    providers: [{ provide: DialogService, useClass: BackDialogService }],
    templateUrl: './categories-menu.component.html',
    changeDetection: ChangeDetectionStrategy.Eager,
    styleUrl: './categories-menu.component.scss'
})
export class CategoriesMenuComponent {
  readonly maxLength = CATEGORY_NAME_MAX_LENGTH;
  categories = this.itemsService.categories;
  grouped = this.itemsService.grouped;

  newName = '';
  newLook: CategoryLook = { icon: null };
  /** The category being edited, if any. */
  editingId?: number;
  editingName = '';
  editingLook: CategoryLook = { icon: null };
  /** Whose icons and colors are unfolded, if any. */
  openLook?: 'new' | 'editing';

  get isAdmin(): boolean {
    return this.lists.selected?.isAdmin ?? false;
  }

  constructor(
    private itemsService: ItemsListService,
    private lists: ListsService,
    private messageService: MessageService,
    private dialogService: DialogService
  ) {}

  setGrouped(grouped: boolean) {
    this.itemsService.setGrouped(grouped);
  }

  add() {
    const name = this.newName.trim();
    if (!name || !this.checkAvailable(name)) return;

    const { icon, color } = this.newLook;
    this.itemsService.addCategory(name, icon, color).subscribe(() => {
      this.newName = '';
      this.newLook = { icon: null };
      this.openLook = undefined;
      this.success('Categoria afegida correctament');
    });
  }

  toggleLook(look: 'new' | 'editing') {
    this.openLook = this.openLook === look ? undefined : look;
  }

  startEditing(category: Category) {
    this.openLook = undefined;
    this.editingId = category.id;
    this.editingName = category.name;
    this.editingLook = { icon: category.icon ?? null, color: category.color };
  }

  save(category: Category) {
    const name = this.editingName.trim();
    const { icon, color } = this.editingLook;
    if (
      name === category.name &&
      icon === (category.icon ?? null) &&
      color === category.color
    ) {
      this.editingId = undefined;
      return;
    }
    if (!name || !this.checkAvailable(name, category.id)) return;

    this.itemsService.updateCategory(category.id, name, icon, color).subscribe(() => {
      this.editingId = undefined;
      this.success('Categoria actualitzada correctament');
    });
  }

  remove(category: Category) {
    const count = this.itemsService.countItems(category.id);
    const ref = this.dialogService.open(DeleteItemComponent, {
      header: `Esborrar "${category.name}"?`,
      data: {
        consequence:
          count === 0
            ? undefined
            : count === 1
              ? '1 compra quedarà sense categoria.'
              : `${count} compres quedaran sense categoria.`,
      },
      modal: true,
      dismissableMask: true,
    });

    ref?.onClose
      .pipe(
        filter((accepted: boolean) => accepted),
        switchMap(() => this.itemsService.removeCategory(category.id))
      )
      .subscribe(() => this.success(`${category.name} esborrada correctament`));
  }

  private checkAvailable(name: string, exceptId?: number): boolean {
    const available = !this.itemsService.isCategoryNameTaken(name, exceptId);
    if (!available) {
      this.messageService.add({
        severity: 'error',
        detail: 'Ja hi ha una categoria amb aquest nom',
        life: 5000,
      });
    }
    return available;
  }

  private success(detail: string) {
    this.messageService.add({ severity: 'success', detail, life: 5000 });
  }
}
