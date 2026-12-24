import {
  Component,
  ElementRef,
  OnDestroy,
  inject,
  output,
  signal,
} from '@angular/core';
import { getAxis, isSwipe } from './swipe';

/** Phones use slides that start this close to the edge to go back, in px. */
const EDGE = 24;
/** Only the latest movement tells a flick from a slow slide, in ms. */
const SPEED_WINDOW = 100;
/** Matches the transition in the styles, in ms. */
const LEAVE_TIME = 150;

/** Lets its content be slid to either side to mark it as bought. */
@Component({
  selector: 'app-swipe',
  templateUrl: './swipe.component.html',
  styleUrl: './swipe.component.scss',
  host: { '(pointerdown)': 'start($event)' },
})
export class SwipeComponent implements OnDestroy {
  readonly swiped = output<void>();

  protected readonly offset = signal(0);
  protected readonly sliding = signal(false);
  protected readonly done = signal(false);
  protected readonly leaving = signal(false);

  private readonly host: HTMLElement = inject(ElementRef).nativeElement;
  private listeners?: AbortController;
  private leaveTimer?: ReturnType<typeof setTimeout>;

  ngOnDestroy(): void {
    this.listeners?.abort();
    clearTimeout(this.leaveTimer);
  }

  protected start(down: PointerEvent): void {
    if (!down.isPrimary || down.button !== 0 || this.leaving()) return;
    if (
      down.pointerType !== 'mouse' &&
      (down.clientX < EDGE || down.clientX > window.innerWidth - EDGE)
    ) {
      return;
    }

    const width = this.host.offsetWidth;
    let recent = [down];

    const track = (event: PointerEvent) => {
      recent = [
        ...recent.filter((e) => event.timeStamp - e.timeStamp < SPEED_WINDOW),
        event,
      ];
    };

    const move = (event: PointerEvent) => {
      const dx = event.clientX - down.clientX;
      if (!this.sliding()) {
        const axis = getAxis(dx, event.clientY - down.clientY);
        if (axis === 'vertical') this.stop();
        if (axis !== 'horizontal') return;
        this.sliding.set(true);
      }
      track(event);
      this.offset.set(dx);
      this.done.set(isSwipe(dx, 0, width));
    };

    const up = (event: PointerEvent) => {
      if (!this.sliding()) return this.stop();
      track(event);
      const time = event.timeStamp - recent[0].timeStamp;
      const speed = (event.clientX - recent[0].clientX) / Math.max(time, 1);
      if (isSwipe(event.clientX - down.clientX, speed, width)) {
        this.leave();
      } else {
        this.stop();
      }
    };

    this.listeners?.abort();
    this.listeners = new AbortController();
    // On the document because a mouse can leave the card before it starts to
    // slide, and only during a press so that hovering costs nothing.
    const on = (type: string, handler: (event: PointerEvent) => void) =>
      document.addEventListener(
        type,
        (event) => {
          const pointer = event as PointerEvent;
          if (pointer.pointerId === down.pointerId) handler(pointer);
        },
        { signal: this.listeners!.signal },
      );
    on('pointermove', move);
    on('pointerup', up);
    // The browser took over, to scroll or to go back.
    on('pointercancel', () => this.stop());
  }

  private stop(): void {
    this.listeners?.abort();
    this.sliding.set(false);
    this.done.set(false);
    this.offset.set(0);
  }

  private leave(): void {
    this.listeners?.abort();
    this.sliding.set(false);
    this.done.set(true);
    this.leaving.set(true);
    this.leaveTimer = setTimeout(() => {
      this.swiped.emit();
      // Normally the card is gone by now. If it isn't, it goes back to its place.
      this.leaving.set(false);
      this.stop();
    }, LEAVE_TIME);
  }
}
