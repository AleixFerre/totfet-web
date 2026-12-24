import { AsyncPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MessageService } from '@openng/optimus-ui/api';
import { ButtonModule } from '@openng/optimus-ui/button';
import { DialogService } from '@openng/optimus-ui/dynamicdialog';
import { InputTextModule } from '@openng/optimus-ui/inputtext';
import { ToggleSwitchModule } from '@openng/optimus-ui/toggleswitch';
import { filter, switchMap } from 'rxjs';
import { DeleteItemComponent } from '../../../shared/popup/delete-item/delete-item.component';
import {
  CATEGORY_NAME_MAX_LENGTH,
  Category,
} from '../../items-list/category.model';
import { ItemsListService } from '../../items-list/items-list.service';

@Component({
    selector: 'app-categories-menu',
    imports: [
        AsyncPipe,
        FormsModule,
        ButtonModule,
        InputTextModule,
        ToggleSwitchModule,
    ],
    providers: [DialogService],
    templateUrl: './categories-menu.component.html',
    changeDetection: ChangeDetectionStrategy.Eager,
    styleUrl: './categories-menu.component.scss'
})
export class CategoriesMenuComponent {
  readonly maxLength = CATEGORY_NAME_MAX_LENGTH;
  categories = this.itemsService.categories;
  grouped = this.itemsService.grouped;

  newName = '';
  /** The category being renamed, if any. */
  editingId?: number;
  editingName = '';

  constructor(
    private itemsService: ItemsListService,
    private messageService: MessageService,
    private dialogService: DialogService
  ) {}

  setGrouped(grouped: boolean) {
    this.itemsService.setGrouped(grouped);
  }

  add() {
    const name = this.newName.trim();
    if (!name || !this.checkAvailable(name)) return;

    this.itemsService.addCategory(name).subscribe(() => {
      this.newName = '';
      this.success('Categoria afegida correctament');
    });
  }

  startEditing(category: Category) {
    this.editingId = category.id;
    this.editingName = category.name;
  }

  rename(category: Category) {
    const name = this.editingName.trim();
    if (name === category.name) {
      this.editingId = undefined;
      return;
    }
    if (!name || !this.checkAvailable(name, category.id)) return;

    this.itemsService.renameCategory(category.id, name).subscribe(() => {
      this.editingId = undefined;
      this.success('Categoria actualitzada correctament');
    });
  }

  remove(category: Category) {
    const ref = this.dialogService.open(DeleteItemComponent, {
      header: `Esborrar "${category.name}"?`,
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
