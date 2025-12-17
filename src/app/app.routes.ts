import { Routes } from '@angular/router';
import { Home } from './components/home/home';
import { Calendar } from './components/calendar/calendar';
import { BookingComponent } from './components/booking/booking';
import { Login } from './components/login/login';
import { Admin } from './components/admin/admin';
import { AllImages } from './components/all-images/all-images';
import { MyPage } from './components/my-page/my-page';
import { ThingsToDo } from './components/things-to-do/things-to-do';
import { authGuard } from './guards/auth.guard';

export const routes: Routes = [
  { path: 'login', component: Login },
  { path: '', component: Home, canActivate: [authGuard] },
  { path: 'home', component: Home, canActivate: [authGuard] },
  { path: 'calendar', component: Calendar, canActivate: [authGuard] },
  { path: 'booking', component: BookingComponent, canActivate: [authGuard] },
  { path: 'things-to-do', component: ThingsToDo, canActivate: [authGuard] },
  { path: 'admin', component: Admin, canActivate: [authGuard] },
  { path: 'all-images', component: AllImages, canActivate: [authGuard] },
  { path: 'my-page', component: MyPage, canActivate: [authGuard] },
  { path: '**', redirectTo: 'login' }
];
