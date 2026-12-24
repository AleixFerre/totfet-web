import { ChangeDetectionStrategy, Component } from '@angular/core';
import { Router } from '@angular/router';
import { ButtonModule } from '@openng/optimus-ui/button';
import { SessionService } from '../../auth/session.service';
import { CreateListComponent } from '../../lists/create-list/create-list.component';

/** What home shows to a user who doesn't belong to any list. */
@Component({
    selector: 'app-no-lists',
    imports: [ButtonModule, CreateListComponent],
    templateUrl: './no-lists.component.html',
    changeDetection: ChangeDetectionStrategy.Eager,
    styleUrl: './no-lists.component.scss'
})
export class NoListsComponent {
  constructor(
    private session: SessionService,
    private router: Router
  ) {}

  logOut() {
    this.session.logOut();
    this.router.navigate(['/login']);
  }
}
