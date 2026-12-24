import {
  CdkVirtualScrollViewport,
  ScrollingModule,
} from '@angular/cdk/scrolling';
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { FormsModule } from '@angular/forms';
import versions from '@material-symbols/metadata/versions.json';
import { ButtonModule } from '@openng/optimus-ui/button';
import {
  DynamicDialogConfig,
  DynamicDialogRef,
} from '@openng/optimus-ui/dynamicdialog';
import { InputTextModule } from '@openng/optimus-ui/inputtext';
import { IconComponent } from '../../../../shared/icon/icon.component';

const NAMES = Object.keys(versions);
/** Has to match the columns in the styles. */
const COLUMNS = 5;

/**
 * Closes with the name of the chosen icon, or `null` for none. Open it with a
 * dynamic `import()`: it carries the names of the whole library.
 */
@Component({
  selector: 'app-icon-picker',
  imports: [
    ScrollingModule,
    FormsModule,
    ButtonModule,
    InputTextModule,
    IconComponent,
  ],
  templateUrl: './icon-picker.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrl: './icon-picker.component.scss',
})
export class IconPickerComponent {
  readonly ref = inject(DynamicDialogRef);
  readonly current: string | null = inject(DynamicDialogConfig).data;

  readonly search = signal('');
  readonly rows = computed(() => {
    const words = this.search().toLowerCase().split(/[\s_]+/);
    const found = NAMES.filter((name) => words.every((w) => name.includes(w)));
    return Array.from({ length: Math.ceil(found.length / COLUMNS) }, (_, i) =>
      found.slice(i * COLUMNS, (i + 1) * COLUMNS),
    );
  });

  private viewport = viewChild(CdkVirtualScrollViewport);

  setSearch(search: string) {
    this.search.set(search);
    this.viewport()?.scrollToIndex(0);
  }
}
