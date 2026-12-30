import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { Authentication, Trips, Trip, message } from './services';

@Component({ standalone: true, imports: [FormsModule], template: `
<div class="login-layout"><section class="login-story"><p class="eyebrow">TRAVLR GETAWAYS</p><h1>A thoughtful catalog<br>starts behind the scenes.</h1><p>Manage the sample trips that appear on the public website, with administrator access and a shared catalog.</p><a href="/travel">Explore the public collection →</a></section>
<section class="login-panel"><span class="pill">ADMINISTRATOR ACCESS</span><h2>Welcome back.</h2><p class="muted">Sign in with the administrator account set up for this demo.</p>
<form (ngSubmit)="submit()"><label for="email">Email address</label><input id="email" name="email" type="email" autocomplete="username" [(ngModel)]="email" required maxlength="254">
<label for="password">Password</label><input id="password" name="password" type="password" autocomplete="current-password" [(ngModel)]="password" required maxlength="128">
@if (error()) {<p role="alert" class="alert">{{error()}}</p>}<button class="button" type="submit" [disabled]="busy()">{{busy() ? 'Signing in…' : 'Sign in'}}</button></form><p class="small muted">Credentials are configured locally. There is no shared default password.</p></section></div>` })
export class LoginPage {
  private readonly auth = inject(Authentication); private readonly router = inject(Router);
  email = ''; password = ''; readonly error = signal(''); readonly busy = signal(false);
  async submit(): Promise<void> {
    this.error.set(''); if (!this.email || !this.password) { this.error.set('Enter your email and password.'); return; }
    this.busy.set(true);
    try { const user = await this.auth.signIn(this.email, this.password); if (user.role !== 'admin') { this.auth.logout(); this.error.set('This account does not have administrator access.'); } else { await this.router.navigateByUrl('/'); } }
    catch (error) { this.error.set(message(error)); }
    finally { this.busy.set(false); this.password = ''; }
  }
}
@Component({ standalone: true, imports: [CommonModule, RouterLink], template: `
<section class="page-heading"><div><p class="eyebrow">CATALOG WORKSPACE</p><h1>Manage your getaways.</h1><p class="muted">Keep the public collection clear, consistent, and up to date.</p></div><a class="button" routerLink="/trips/new">+ Add trip</a></section>
<section class="stats"><div><span class="stat-number">{{trips().length}}</span><span>sample trips</span></div><div><span class="stat-number">Shared</span><span>public catalog records</span></div><div><span class="stat-number">Admin</span><span>write access required</span></div></section>
@if (loading()) {<p role="status">Loading the catalog…</p>}@if (error()) {<p role="alert" class="alert">{{error()}}</p>}
<div class="admin-grid">@for (trip of trips(); track trip.code) {<article class="admin-card"><img [src]="'/images/' + trip.image" [alt]="'Sample scenery for ' + trip.name"><div class="card-content"><p class="eyebrow">{{trip.code}}</p><h2>{{trip.name}}</h2><p class="muted">{{trip.resort}}</p><div class="meta"><span>{{trip.start | date:'mediumDate':'UTC'}}</span><strong>{{trip.perPerson | currency:'USD'}}</strong></div><p class="card-description">{{trip.description}}</p>
@if (deleting() === trip.code) {<div class="confirm-box"><p>Delete this trip from the sample catalog?</p><button class="button danger" (click)="remove(trip.code)" [disabled]="busy()">Confirm deletion</button><button class="button subtle" (click)="deleting.set('')">Cancel</button></div>}
@else {<div class="card-actions"><a class="button subtle" [routerLink]="['/trips',trip.code,'edit']" [attr.aria-label]="'Edit ' + trip.name">Edit trip</a><button class="delete-link" (click)="deleting.set(trip.code)" [attr.aria-label]="'Delete ' + trip.name">Delete</button></div>}
</div></article>}@empty { @if (!loading()) {<div class="empty"><h2>The catalog is empty.</h2><p>Add a sample itinerary to get started.</p></div>} }</div>` })
export class ListingPage implements OnInit {
  private readonly api = inject(Trips);
  readonly trips = signal<Trip[]>([]); readonly loading = signal(true); readonly error = signal(''); readonly deleting = signal(''); readonly busy = signal(false);
  ngOnInit(): void { void this.load(); }
  async load(): Promise<void> { try { this.trips.set(await this.api.list()); } catch (error) { this.error.set(message(error)); } finally { this.loading.set(false); } }
  async remove(code: string): Promise<void> { this.busy.set(true); this.error.set(''); try { await this.api.remove(code); this.deleting.set(''); await this.load(); } catch (error) { this.error.set(message(error)); } finally { this.busy.set(false); } }
}
@Component({ standalone: true, imports: [ReactiveFormsModule, RouterLink], template: `
<a routerLink="/" class="back-link">← Back to the catalog</a><section class="page-heading"><div><p class="eyebrow">CATALOG EDITOR</p><h1>{{code ? 'Edit trip' : 'Add a getaway'}}</h1><p class="muted">All fields are required. Records are fictional examples, not live travel offers.</p></div></section>
@if (loading()) {<p role="status">Loading trip details…</p>}
<form class="editor" [formGroup]="form" (ngSubmit)="save()"><div class="form-grid"><div><label for="code">Trip code</label><input id="code" formControlName="code" [readOnly]="!!code" placeholder="REEF2027"><span class="hint">3–32 letters, numbers, underscores, or hyphens. Fixed after creation.</span></div><div><label for="name">Trip name</label><input id="name" formControlName="name" maxlength="100"></div><div><label for="length">Duration</label><input id="length" formControlName="length" placeholder="4 nights / 5 days" maxlength="80"></div><div><label for="start">Sample departure</label><input id="start" type="date" formControlName="start"></div><div><label for="resort">Resort</label><input id="resort" formControlName="resort" maxlength="120"></div><div><label for="price">Sample price per person (USD)</label><input id="price" type="number" min="0" max="1000000" step="0.01" formControlName="perPerson"></div><div class="full"><label for="image">Catalog image</label><select id="image" formControlName="image">@for (image of images(); track image) {<option [value]="image">{{image}}</option>}</select></div><div class="full"><label for="description">Description</label><textarea id="description" formControlName="description" rows="5" maxlength="3000"></textarea><span class="hint">Plain-text description.</span></div></div>
@if (error()) {<p role="alert" class="alert">{{error()}}</p>}<div class="form-actions"><a routerLink="/" class="button subtle">Cancel</a><button type="submit" class="button" [disabled]="busy() || loading()">{{busy() ? 'Saving…' : 'Save trip'}}</button></div></form>` })
export class TripFormPage implements OnInit {
  private readonly api = inject(Trips); private readonly router = inject(Router); private readonly route = inject(ActivatedRoute); private readonly fb = inject(FormBuilder);
  readonly code = this.route.snapshot.paramMap.get('code') || '';
  readonly error = signal(''); readonly busy = signal(false); readonly loading = signal(true); readonly images = signal<string[]>([]);
  readonly form = this.fb.nonNullable.group({ code: ['', [Validators.required, Validators.pattern(/^[A-Za-z0-9][A-Za-z0-9_-]{2,31}$/)]], name: ['', [Validators.required, Validators.maxLength(100)]], length: ['', Validators.required], start: ['', Validators.required], resort: ['', Validators.required], perPerson: ['', Validators.required], image: ['reef1.jpg', Validators.required], description: ['', [Validators.required, Validators.maxLength(3000)]] });
  async ngOnInit(): Promise<void> { try { this.images.set(await this.api.images()); if (this.code) { const trip = await this.api.get(this.code); this.form.patchValue({ ...trip, start: trip.start.slice(0,10) }); } } catch (error) { this.error.set(message(error)); } finally { this.loading.set(false); } }
  async save(): Promise<void> {
    this.error.set(''); this.form.markAllAsTouched(); if (this.form.invalid) { this.error.set('Complete all fields and use a valid trip code.'); return; }
    this.busy.set(true);
    try { const trip = this.form.getRawValue() as Trip; if (this.code) await this.api.update(this.code, trip); else await this.api.create(trip); await this.router.navigateByUrl('/'); }
    catch (error) { this.error.set(message(error)); } finally { this.busy.set(false); }
  }
}
