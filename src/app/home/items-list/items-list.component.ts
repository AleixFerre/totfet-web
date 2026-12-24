import { AsyncPipe } from '@angular/common';
import { Component, ChangeDetectionStrategy } from '@angular/core';
import { MessageService } from '@openng/optimus-ui/api';
import { Observable } from 'rxjs';
import { CardComponent } from '../../shared/card/card.component';
import { CardAction } from '../../shared/card/card.model';
import { LOCAL_STORAGE_KEYS } from '../../shared/globals';
import { IconComponent } from '../../shared/icon/icon.component';
import { SwipeComponent } from '../../shared/swipe/swipe.component';
import { ItemGroup } from './category.model';
import { ItemsListService } from './items-list.service';
import { Item } from './items.model';

@Component({
    selector: 'app-items-list',
    imports: [AsyncPipe, CardComponent, IconComponent, SwipeComponent],
    templateUrl: './items-list.component.html',
    changeDetection: ChangeDetectionStrategy.Eager,
    styleUrl: './items-list.component.scss'
})
export class ItemsListComponent {
  groups: Observable<ItemGroup[]> = this.itemsService.openGroups;

  /** Until something is bought for the first time on this device. */
  showSwipeHint = !localStorage.getItem(LOCAL_STORAGE_KEYS.SWIPE_LEARNED);

  readonly CardAction = CardAction;
  readonly CardActions = [CardAction.ShoppingCart];
  readonly CardActionCallBack: Record<CardAction, Function> = {
    [CardAction.Edit]: () => {},
    [CardAction.Delete]: () => {},
    [CardAction.ShoppingCart]: (item: Item) => {
      this.showSwipeHint = false;
      localStorage.setItem(LOCAL_STORAGE_KEYS.SWIPE_LEARNED, 'true');
      this.itemsService.closeItem(item.id).subscribe({
        next: () =>
          this.messageService.add({
            severity: 'success',
            detail: 'Compra tancada correctament',
            life: 5000,
          }),
        error: () =>
          this.messageService.add({
            severity: 'error',
            detail: 'Error al tancar la compra',
            life: 5000,
          }),
      });
    },
  };

  constructor(
    private itemsService: ItemsListService,
    private messageService: MessageService
  ) {}

  manageClicked(item: Item, action: CardAction) {
    this.CardActionCallBack[action](item);
  }
}
