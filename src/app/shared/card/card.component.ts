import { Component, EventEmitter, Input, Output, ChangeDetectionStrategy } from '@angular/core';
import { ButtonModule } from '@openng/optimus-ui/button';
import { Item } from '../../home/items-list/items.model';
import { CardAction, CardActionIcons, CardActionLabels, CardActionSeverities } from './card.model';

@Component({
    selector: 'app-card',
    imports: [ButtonModule],
    templateUrl: './card.component.html',
    changeDetection: ChangeDetectionStrategy.Eager,
    styleUrl: './card.component.scss'
})
export class CardComponent {
  @Input() item!: Item;
  @Input() actions!: CardAction[];
  /** Shows the actions only to people who get to them with the keyboard. */
  @Input() actionsOnFocus = false;
  @Output() onClick = new EventEmitter<CardAction>();

  CardActionIcons = CardActionIcons;
  CardActionLabels = CardActionLabels;
  CardActionSeverities = CardActionSeverities;
}
