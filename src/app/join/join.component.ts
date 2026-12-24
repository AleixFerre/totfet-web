import { HttpErrorResponse } from '@angular/common/http';
import { ChangeDetectionStrategy, Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { ButtonModule } from '@openng/optimus-ui/button';
import { MessageModule } from '@openng/optimus-ui/message';
import { parseInvitation } from '../lists/invitation';
import { ListsService } from '../lists/lists.service';
import { errorMessage } from '../shared/http-errors';
import { List } from '../shared/list.model';

/** Where the links made by ShareListComponent lead. */
@Component({
    selector: 'app-join',
    imports: [ButtonModule, MessageModule],
    templateUrl: './join.component.html',
    changeDetection: ChangeDetectionStrategy.Eager,
    styleUrl: './join.component.scss'
})
export class JoinComponent implements OnInit {
  readonly invitation = parseInvitation(
    this.route.snapshot.queryParamMap,
    this.route.snapshot.fragment
  );
  isBusy = false;
  error?: string;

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

  join() {
    if (!this.invitation || this.isBusy) return;
    this.isBusy = true;
    this.error = undefined;
    this.lists.join(this.invitation).subscribe({
      next: () => this.goHome(),
      error: (err: HttpErrorResponse) => {
        this.isBusy = false;
        this.error = errorMessage(err, { 403: "L'enllaç no és vàlid" });
      },
    });
  }

  open(list: List) {
    this.lists.select(list);
    this.goHome();
  }

  goHome() {
    // Going back must not show the link again, as it only works once.
    this.router.navigate(['/home'], { replaceUrl: true });
  }
}
