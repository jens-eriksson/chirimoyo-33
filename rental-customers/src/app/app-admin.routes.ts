import { Routes } from '@angular/router';
import { Login } from './components/login/login';
import { Admin } from './components/admin/admin';
import { adminAuthGuard } from './guards/admin-auth.guard';
import { authGuard } from './guards/auth.guard';

export const adminRoutes: Routes = [
  { path: 'login', component: Login },
  { path: '', component: Admin, canActivate: [adminAuthGuard] },
  { path: '**', redirectTo: 'login' }
];
