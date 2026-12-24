import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  inject,
  signal,
} from '@angular/core';
import { ButtonModule } from '@openng/optimus-ui/button';
import { InputGroupModule } from '@openng/optimus-ui/inputgroup';
import { InputGroupAddonModule } from '@openng/optimus-ui/inputgroupaddon';
import { InputTextModule } from '@openng/optimus-ui/inputtext';
import { AutofocusDirective } from '../../../shared/autofocus.directive';
import { ItemsListService } from '../../items-list/items-list.service';

@Component({
    selector: 'app-search-bar',
    imports: [
        AutofocusDirective,
        ButtonModule,
        InputGroupModule,
        InputGroupAddonModule,
        InputTextModule
    ],
    templateUrl: './search-bar.component.html',
    changeDetection: ChangeDetectionStrategy.Eager,
    styleUrl: './search-bar.component.scss'
})
export class SearchBarComponent {
  openSearchBox: boolean = false;
  readonly keyboardHeight = signal(0);

  constructor(private itemsService: ItemsListService) {
    // Phones draw the keyboard over the page, so `bottom: 0` is behind it. Only
    // the visual viewport shrinks to the part that can still be seen.
    const viewport = window.visualViewport;
    if (!viewport) return;
    const measure = () => {
      const hidden = window.innerHeight - viewport.height - viewport.offsetTop;
      // Zooming in shrinks it too.
      this.keyboardHeight.set(viewport.scale > 1.01 ? 0 : Math.max(0, hidden));
    };
    viewport.addEventListener('resize', measure);
    viewport.addEventListener('scroll', measure);
    inject(DestroyRef).onDestroy(() => {
      viewport.removeEventListener('resize', measure);
      viewport.removeEventListener('scroll', measure);
    });
  }

  closeSearch() {
    this.openSearchBox = false;
    this.itemsService.setSearchValue('');
  }

  onSearchBoxChange(searchValue: any) {
    this.itemsService.setSearchValue(searchValue.target.value);
  }
}
