import { ChangeDetectionStrategy, Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { ButtonModule } from '@openng/optimus-ui/button';
import { parseInvitation } from '../lists/invitation';
import { ListFormComponent } from '../lists/list-form/list-form.component';
import { ListsService } from '../lists/lists.service';
import { List } from '../shared/list.model';

/** Where the links made by ShareListComponent lead. */
@Component({
    selector: 'app-join',
    imports: [ButtonModule, ListFormComponent],
    templateUrl: './join.component.html',
    changeDetection: ChangeDetectionStrategy.Eager,
    styleUrl: './join.component.scss'
})
export class JoinComponent implements OnInit {
  readonly invitation = parseInvitation(this.route.snapshot.queryParamMap);
  readonly password = this.route.snapshot.fragment ?? '';

  constructor(
    private lists: ListsService,
    private route: ActivatedRoute,
    private router: Router
  ) {}

  /** Set when the user already belongs to the list. */
  get joined(): List | undefined {
    return this.lists.lists?.find((l) => l.id === this.invitation?.id);
  }

  ngOnInit(): void {
    this.lists.load();
  }

  open(list: List) {
    this.lists.select(list);
    this.goHome();
  }

  goHome() {
    // Going back must not show the link again, as it may have the password.
    this.router.navigate(['/home'], { replaceUrl: true });
  }
}
