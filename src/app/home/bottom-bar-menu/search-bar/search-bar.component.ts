import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  inject,
} from '@angular/core';
import { ButtonModule } from '@openng/optimus-ui/button';
import { InputGroupModule } from '@openng/optimus-ui/inputgroup';
import { InputGroupAddonModule } from '@openng/optimus-ui/inputgroupaddon';
import { InputTextModule } from '@openng/optimus-ui/inputtext';
import { AutofocusDirective } from '../../../shared/autofocus.directive';
import { onBack } from '../../../shared/back/on-back';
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
  private releaseBack = () => {};

  constructor(private itemsService: ItemsListService) {
    inject(DestroyRef).onDestroy(() => this.releaseBack());
  }

  openSearch() {
    this.openSearchBox = true;
    this.releaseBack = onBack(() => this.closeSearch());
  }

  closeSearch() {
    this.releaseBack();
    this.openSearchBox = false;
    this.itemsService.setSearchValue('');
  }

  onSearchBoxChange(searchValue: any) {
    this.itemsService.setSearchValue(searchValue.target.value);
  }
}
