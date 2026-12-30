import { Routes } from '@angular/router';
import { LoginPage, ListingPage, TripFormPage } from './pages';
import { adminGuard } from './services';
export const routes: Routes = [
  { path: 'login', component: LoginPage },
  { path: '', pathMatch: 'full', component: ListingPage, canActivate: [adminGuard] },
  { path: 'trips/new', component: TripFormPage, canActivate: [adminGuard] },
  { path: 'trips/:code/edit', component: TripFormPage, canActivate: [adminGuard] },
  { path: '**', redirectTo: '' }
];
