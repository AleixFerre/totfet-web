import { Injectable } from '@angular/core';
import {
  Subscription,
  combineLatest,
  distinctUntilChanged,
  fromEvent,
  map,
  startWith,
} from 'rxjs';
import { SessionService } from '../auth/session.service';
import { ListsService } from '../lists/lists.service';
import { CLIENT_ID, url } from '../shared/globals';
import { ItemsListService } from './items-list/items-list.service';

const MIN_RETRY_MS = 2_000;
const MAX_RETRY_MS = 60_000;

/**
 * Shows the changes that others make to the selected list as they happen. The
 * server says that something changed, and the list is loaded again.
 */
@Injectable({ providedIn: 'root' })
export class LiveUpdatesService {
  private running?: Subscription;
  private connection?: AbortController;

  constructor(
    private items: ItemsListService,
    private lists: ListsService,
    private session: SessionService,
  ) {}

  start(): void {
    // Disconnected while the app isn't on screen: phones cut the connection
    // anyway, and it would keep the server awake.
    const isVisible = fromEvent(document, 'visibilitychange').pipe(
      startWith(null),
      map(() => document.visibilityState === 'visible'),
      distinctUntilChanged(),
    );
    const listId = this.lists.selectedChanges.pipe(
      map((list) => list?.id),
      distinctUntilChanged(),
    );
    let wasHidden = false;

    this.running = combineLatest([listId, isVisible]).subscribe(([id, visible]) => {
      this.connection?.abort();
      if (!visible) {
        wasHidden = true;
        return;
      }
      if (wasHidden) {
        wasHidden = false;
        this.items.refreshItems();
      }
      if (id !== undefined) {
        this.connection = new AbortController();
        this.listen(id, this.connection.signal);
      }
    });
  }

  stop(): void {
    this.running?.unsubscribe();
    this.connection?.abort();
  }

  private async listen(listId: number, signal: AbortSignal): Promise<void> {
    let retryMs = MIN_RETRY_MS;
    while (!signal.aborted) {
      try {
        await this.read(listId, signal, () => (retryMs = MIN_RETRY_MS));
      } catch {
        // No connection, or the server is starting.
      }
      if (signal.aborted) return;
      await new Promise((resolve) => setTimeout(resolve, retryMs));
      retryMs = Math.min(retryMs * 2, MAX_RETRY_MS);
    }
  }

  /** Not an EventSource, which can't send headers. */
  private async read(
    listId: number,
    signal: AbortSignal,
    onConnected: () => void,
  ): Promise<void> {
    // The service worker would otherwise stay in the middle.
    const response = await fetch(`${url}/events?ngsw-bypass`, {
      signal,
      headers: {
        Authorization: `Bearer ${this.session.token}`,
        'X-List-Id': String(listId),
        'X-Client-Id': CLIENT_ID,
      },
    });
    if (response.status === 401 || response.status === 403) {
      // Logged out, or removed from the list: this finds out which.
      this.items.refreshItems();
    }
    if (!response.ok || !response.body) return;

    onConnected();
    const reader = response.body.pipeThrough(new TextDecoderStream()).getReader();
    let text = '';
    while (true) {
      const { done, value } = await reader.read();
      if (done || signal.aborted) return;
      const messages = (text + value).split('\n\n');
      text = messages.pop()!;
      if (messages.includes('data: lists')) {
        this.items.refreshItems();
      } else if (messages.some((message) => message.startsWith('data:'))) {
        this.items.reloadContents();
      }
    }
  }
}
