import {
  Component,
  ElementRef,
  computed,
  effect,
  inject,
  input,
  signal,
} from '@angular/core';
import { encodeQR } from 'qr';
import { isIconFontLoaded } from '../../shared/icon/icon.component';
import {
  Device,
  INSTALLATIONS,
  SceneName,
  SceneState,
  isPhone,
} from '../help.model';
import { DRAWER_HEIGHT, getFrames, getLayout } from './scene-frames';

const DESCRIPTIONS: Record<Exclude<SceneName, 'install'>, string> = {
  add: 'Prem el botó de més, escriu el nom i prem "Afegir".',
  buy: 'Llisca el producte cap a un costat.',
  share: 'Obre les llistes, prem la icona de compartir i ensenya el codi QR.',
};

const qr = encodeQR('https://totfet.aleixferre.com', 'raw', { border: 2 });

/** An animated drawing of how to do something, on the screen of a device. */
@Component({
  selector: 'app-help-scene',
  templateUrl: './help-scene.component.html',
  styleUrl: './help-scene.component.scss',
})
export class HelpSceneComponent {
  readonly scene = input.required<SceneName>();
  readonly device = input.required<Device>();

  private readonly frames = computed(() => getFrames(this.scene(), this.device()));
  private readonly index = signal(0);
  private readonly isVisible = signal(false);

  protected readonly Device = Device;
  protected readonly isFontLoaded = isIconFontLoaded;
  protected readonly isPhone = computed(() => isPhone(this.device()));
  protected readonly layout = computed(() => getLayout(this.device()));
  protected readonly installation = computed(() => INSTALLATIONS[this.device()]);
  protected readonly description = computed(() => {
    const scene = this.scene();
    return scene === 'install'
      ? this.installation().description
      : DESCRIPTIONS[scene];
  });
  /** Every change up to the current frame. */
  protected readonly state = computed(
    () =>
      Object.assign({}, ...this.frames().slice(0, this.index() + 1)) as SceneState,
  );
  protected readonly products = computed(() => {
    const { isAdded, isBought, slide } = this.state();
    if (this.scene() === 'add') {
      return ['Pa', 'Pomes', 'Llet'].map((name, row) => ({
        name,
        row,
        slide: 0,
        isHidden: row === 2 && !isAdded,
      }));
    }
    return ['Pa', 'Llet', 'Pomes'].map((name, row) => {
      const isMoved = this.scene() === 'buy' && row === 1;
      return {
        name,
        row: isBought && row === 2 ? 1 : row,
        slide: isMoved ? slide : 0,
        isHidden: isMoved && isBought,
      };
    });
  });

  protected readonly drawerHeight = DRAWER_HEIGHT;
  protected readonly qrSize = qr.length;
  protected readonly qrPath = qr
    .flatMap((row, y) => row.map((dark, x) => (dark ? `M${x} ${y}h1v1h-1z` : '')))
    .join('');

  constructor() {
    const host: HTMLElement = inject(ElementRef).nativeElement;

    // Off screen it stops, and it starts from the beginning when it comes back.
    effect((onCleanup) => {
      const observer = new IntersectionObserver(
        ([entry]) => this.isVisible.set(entry.isIntersecting),
        { threshold: 0.4 },
      );
      observer.observe(host);
      onCleanup(() => observer.disconnect());
    });

    effect((onCleanup) => {
      const frames = this.frames();
      this.index.set(0);
      if (!this.isVisible()) return;

      let timer: ReturnType<typeof setTimeout>;
      const play = (index: number) => {
        this.index.set(index);
        timer = setTimeout(
          () => play((index + 1) % frames.length),
          frames[index].ms,
        );
      };
      play(0);
      onCleanup(() => clearTimeout(timer));
    });
  }

  protected move([x, y]: readonly [number, number]): string {
    return `${x}px ${y}px`;
  }
}
