import { Component, inject } from '@angular/core';
import { RouterOutlet, Router } from '@angular/router';
import { Authentication } from './services';
@Component({ selector: 'app-root', standalone: true, imports: [RouterOutlet], template: `
  <header class="admin-header"><a href="/" class="brand"><span class="mark" aria-hidden="true">T</span><span>travlr <small>TRIP MANAGEMENT</small></span></a>
    <nav aria-label="Administration navigation"><a href="/travel">Public catalog ↗</a>@if (auth.user()) {<span class="user-name">{{auth.user()?.name}}</span><button class="button subtle" (click)="logout()">Sign out</button>}</nav>
  </header><main class="admin-main"><router-outlet /></main><footer class="admin-footer">CS465 coursework demonstration · No reservations or payments · Session ends on page reload.</footer>` })
export class AppComponent {
  readonly auth = inject(Authentication); private readonly router = inject(Router);
  logout(): void { this.auth.logout(); void this.router.navigateByUrl('/login'); }
}
