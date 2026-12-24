import { Injectable } from '@angular/core';

/** Space for the raised label above a field. */
const LABEL_HEIGHT = 28;

/**
 * Phones draw the keyboard over the page, so `bottom: 0` is behind it. This
 * keeps its height in `--keyboard-height`, for what has to stay above it.
 */
@Injectable({ providedIn: 'root' })
export class KeyboardService {
  private height = 0;

  start() {
    const viewport = window.visualViewport;
    if (!viewport) return;

    const measure = () => {
      // Only the visual viewport shrinks to the part that can still be seen.
      const hidden = window.innerHeight - viewport.height - viewport.offsetTop;
      // Zooming in shrinks it too.
      const height = viewport.scale > 1.01 ? 0 : Math.max(0, Math.round(hidden));
      if (height === this.height) return;
      this.height = height;
      document.documentElement.style.setProperty(
        '--keyboard-height',
        `${height}px`
      );
      this.scrollDrawer();
    };
    viewport.addEventListener('resize', measure);
    viewport.addEventListener('scroll', measure);
    document.addEventListener('focusin', () => this.scrollDrawer());
  }

  /** Down to its buttons, or as far as the field being written stays in view. */
  private scrollDrawer() {
    const field = document.activeElement;
    const content = field?.closest('.p-drawer-content');
    if (!field || !content || this.height === 0) return;
    const top =
      field.getBoundingClientRect().top -
      content.getBoundingClientRect().top +
      content.scrollTop;
    content.scrollTop = Math.min(content.scrollHeight, top - LABEL_HEIGHT);
  }
}
