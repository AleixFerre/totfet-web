import {
  ChangeDetectionStrategy,
  Component,
  afterNextRender,
  input,
  signal,
} from '@angular/core';

/** Without the font, an icon would be shown as its name. */
const isFontLoaded = signal(false);

/** An icon of Material Symbols. Without a name it only takes up its space. */
@Component({
  selector: 'app-icon',
  template: '{{ isFontLoaded() ? name() : "" }}',
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrl: './icon.component.scss',
  // The name is the text that the font draws, so it must not be translated.
  host: { 'aria-hidden': 'true', translate: 'no' },
})
export class IconComponent {
  readonly name = input<string | null>();
  protected readonly isFontLoaded = isFontLoaded;

  constructor() {
    // The styles that declare the font are not in the page until then.
    afterNextRender(() => {
      // Not available in the tests.
      document.fonts
        ?.load('1em "Material Symbols Outlined"')
        .then((fonts) => isFontLoaded.set(fonts.length > 0))
        .catch(() => {});
    });
  }
}
