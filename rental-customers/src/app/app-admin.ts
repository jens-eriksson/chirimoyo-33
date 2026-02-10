import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet],
  templateUrl: './app-admin.html',
  styleUrl: './app-admin.scss'
})
export class AppAdmin {
  title = 'chirimoyo-33-admin';
}
