import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  afterNextRender,
  computed,
  inject,
  model,
} from '@angular/core';
import { IconComponent } from '../../../../shared/icon/icon.component';
import { CATEGORY_COLORS, CATEGORY_ICONS } from '../../../items-list/category.model';

/** How a category looks. */
export interface CategoryLook {
  /** `null` for none. */
  icon: string | null;
  /** Without one, the server chooses it. */
  color?: string;
}

/** The icons and the colors to choose from. Goes right after the row it is for. */
@Component({
  selector: 'app-look-options',
  imports: [IconComponent],
  host: { 'animate.enter': 'unfold', 'animate.leave': 'fold' },
  templateUrl: './look-options.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrl: './look-options.component.scss',
})
export class LookOptionsComponent {
  readonly look = model.required<CategoryLook>();

  /** The first look, which may not be one of the options. */
  private initial?: CategoryLook;
  readonly icons = computed(() => withCurrent(CATEGORY_ICONS, this.first().icon));
  readonly colors = computed(() => withCurrent(CATEGORY_COLORS, this.first().color));

  constructor() {
    const host: HTMLElement = inject(ElementRef).nativeElement;
    const destroyRef = inject(DestroyRef);

    // Keeps all of it in view while it unfolds.
    afterNextRender(() => {
      if (typeof ResizeObserver === 'undefined') return;
      const observer = new ResizeObserver(() =>
        host.scrollIntoView({ block: 'nearest' }),
      );
      observer.observe(host);
      const stop = () => observer.disconnect();
      host.addEventListener('animationend', stop, { once: true });
      destroyRef.onDestroy(stop);
    });
  }

  pick(change: Partial<CategoryLook>) {
    this.look.update((look) => ({ ...look, ...change }));
  }

  private first(): CategoryLook {
    return (this.initial ??= this.look());
  }
}

/** Takes the place of the last one, so that the rows stay full. */
function withCurrent(options: string[], current?: string | null): string[] {
  return current && !options.includes(current)
    ? [current, ...options.slice(0, -1)]
    : options;
}
