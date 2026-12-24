import { ChangeDetectionStrategy, Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ButtonModule } from '@openng/optimus-ui/button';
import { SelectButtonModule } from '@openng/optimus-ui/selectbutton';
import { IconComponent } from '../shared/icon/icon.component';
import { HelpSceneComponent } from './help-scene/help-scene.component';
import { Device, SceneName, detectDevice } from './help.model';

@Component({
    selector: 'app-help-page',
    imports: [
        FormsModule,
        ButtonModule,
        SelectButtonModule,
        IconComponent,
        HelpSceneComponent,
    ],
    templateUrl: './help-page.component.html',
    changeDetection: ChangeDetectionStrategy.Eager,
    styleUrl: './help-page.component.scss'
})
export class HelpPageComponent {
  readonly devices = Object.values(Device);
  device = detectDevice();
  step = 0;

  readonly steps: { scene: SceneName; title: string; icon: string }[] = [
    { scene: 'install', title: 'Instal·lar', icon: 'download' },
    { scene: 'add', title: 'Afegir', icon: 'add' },
    { scene: 'buy', title: 'Comprar', icon: 'shopping_cart' },
    { scene: 'share', title: 'Compartir', icon: 'qr_code' },
  ];
}
