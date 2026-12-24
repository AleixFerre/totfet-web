import {
  ChangeDetectionStrategy,
  Component,
  Input,
  OnInit,
} from '@angular/core';
import { MessageService } from '@openng/optimus-ui/api';
import { ButtonModule } from '@openng/optimus-ui/button';
import { MessageModule } from '@openng/optimus-ui/message';
import { encodeQR } from 'qr';
import { List } from '../../shared/list.model';
import { invitationUrl } from '../invitation';

@Component({
    selector: 'app-share-list',
    imports: [ButtonModule, MessageModule],
    templateUrl: './share-list.component.html',
    changeDetection: ChangeDetectionStrategy.Eager,
    styleUrl: './share-list.component.scss'
})
export class ShareListComponent implements OnInit {
  @Input({ required: true }) list!: List;

  link = '';
  /** One square of the SVG path per dark module of the code. */
  qrPath = '';
  qrSize = 0;

  readonly canShare = 'share' in navigator;

  constructor(private messageService: MessageService) {}

  ngOnInit(): void {
    this.link = invitationUrl(this.list);

    const modules = encodeQR(this.link, 'raw', { border: 4 });
    this.qrSize = modules.length;
    this.qrPath = modules
      .flatMap((row, y) => row.map((dark, x) => (dark ? `M${x} ${y}h1v1h-1z` : '')))
      .join('');
  }

  async copy() {
    try {
      await navigator.clipboard.writeText(this.link);
      this.messageService.add({
        severity: 'success',
        detail: 'Enllaç copiat',
        life: 3000,
      });
    } catch {
      this.messageService.add({
        severity: 'error',
        detail: "No s'ha pogut copiar. Selecciona l'enllaç i copia'l a mà.",
        life: 5000,
      });
    }
  }

  async share() {
    try {
      await navigator.share({
        title: 'TotFet',
        text: `Uneix-te a la llista "${this.list.name}" a TotFet`,
        url: this.link,
      });
    } catch {
      // Closing the share menu rejects too, and it already shows its own errors.
    }
  }
}
