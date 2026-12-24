import { Component, ChangeDetectionStrategy } from '@angular/core';
import { ButtonModule } from '@openng/optimus-ui/button';
import { DrawerModule } from '@openng/optimus-ui/drawer';
import { NewItemComponent } from '../items-edit-list/new-item/new-item.component';
import { CategoriesMenuComponent } from './categories-menu/categories-menu.component';
import { MultitenantButtonComponent } from './multitenant-button/multitenant-button.component';
import { SearchBarComponent } from './search-bar/search-bar.component';
import { DrawerBackDirective } from '../../shared/back/drawer-back.directive';

@Component({
    selector: 'app-bottom-bar-menu',
    imports: [
        DrawerBackDirective,
        DrawerModule,
        ButtonModule,
        SearchBarComponent,
        MultitenantButtonComponent,
        NewItemComponent,
        CategoriesMenuComponent,
    ],
    templateUrl: './bottom-bar-menu.component.html',
    changeDetection: ChangeDetectionStrategy.Eager,
    styleUrl: './bottom-bar-menu.component.scss'
})
export class BottomBarMenuComponent {
  /** Drawer state, replacing MatBottomSheet.open(NewItemComponent). */
  addOpen = false;
  categoriesOpen = false;

  openAddMenu() {
    this.addOpen = true;
  }

  goToHelp() {
    location.href="./help";
  }
}
