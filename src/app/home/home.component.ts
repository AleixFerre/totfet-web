import { Component, ChangeDetectionStrategy } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { ButtonModule } from '@openng/optimus-ui/button';
import { ProgressBarModule } from '@openng/optimus-ui/progressbar';
import { TabsModule } from '@openng/optimus-ui/tabs';
import { ListsService } from '../lists/lists.service';
import { LOCAL_STORAGE_KEYS } from '../shared/globals';
import { BottomBarMenuComponent } from './bottom-bar-menu/bottom-bar-menu.component';
import { ItemsEditListComponent } from './items-edit-list/items-edit-list.component';
import { ItemsListComponent } from './items-list/items-list.component';
import { ItemsListService } from './items-list/items-list.service';
import { LiveUpdatesService } from './live-updates.service';
import { NoListsComponent } from './no-lists/no-lists.component';

@Component({
    selector: 'app-home',
    imports: [
        ItemsListComponent,
        ItemsEditListComponent,
        BottomBarMenuComponent,
        NoListsComponent,
        ButtonModule,
        TabsModule,
        ProgressBarModule,
    ],
    templateUrl: './home.component.html',
    changeDetection: ChangeDetectionStrategy.Eager,
    styleUrl: './home.component.scss'
})
export class HomeComponent {
  /**
   * Optimus tabs are keyed by an arbitrary `value` rather than a numeric index,
   * so the tabs use '0'/'1' to keep the stored value byte-identical to what
   * MatTabChangeEvent.index used to persist.
   */
  selectedTab = localStorage.getItem(LOCAL_STORAGE_KEYS.SELECTED_TAB) ?? '0';

  constructor(
    public itemsService: ItemsListService,
    public lists: ListsService,
    private liveUpdates: LiveUpdatesService,
    private route: ActivatedRoute,
    private router: Router
  ) {}

  ngOnInit(): void {
    // Opened from a notification.
    const listId = Number(this.route.snapshot.queryParamMap.get('list'));
    if (listId) {
      this.lists.selectOnLoad(listId);
      this.router.navigate([], { queryParams: {}, replaceUrl: true });
    }
    this.itemsService.refreshItems();
    this.liveUpdates.start();
  }

  ngOnDestroy(): void {
    this.liveUpdates.stop();
  }

  onChangeTab(value: string | number | undefined) {
    this.selectedTab = String(value);
    localStorage.setItem(LOCAL_STORAGE_KEYS.SELECTED_TAB, this.selectedTab);
  }
}
