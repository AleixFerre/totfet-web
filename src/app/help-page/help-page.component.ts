import { ChangeDetectionStrategy, Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { SelectButtonModule } from '@openng/optimus-ui/selectbutton';
import { IconComponent } from '../shared/icon/icon.component';
import { HelpSceneComponent } from './help-scene/help-scene.component';
import { Device, SceneName, detectDevice, isPhone } from './help.model';

@Component({
    selector: 'app-help-page',
    imports: [FormsModule, SelectButtonModule, IconComponent, HelpSceneComponent],
    templateUrl: './help-page.component.html',
    changeDetection: ChangeDetectionStrategy.Eager,
    styleUrl: './help-page.component.scss'
})
export class HelpPageComponent {
  readonly devices = Object.values(Device);
  device = detectDevice();
  readonly isPhone = isPhone;

  readonly scenes: { name: SceneName; title: string; icon: string }[] = [
    { name: 'install', title: 'Instal·lar', icon: 'download' },
    { name: 'add', title: 'Afegir', icon: 'add' },
    { name: 'buy', title: 'Comprar', icon: 'shopping_cart' },
    { name: 'share', title: 'Compartir', icon: 'qr_code' },
  ];
}
