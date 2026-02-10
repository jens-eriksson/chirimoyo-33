import { bootstrapApplication } from '@angular/platform-browser';
import { appAdminConfig } from './app/app-admin.config';
import { AppAdmin } from './app/app-admin';

bootstrapApplication(AppAdmin, appAdminConfig)
  .catch((err) => console.error(err));
