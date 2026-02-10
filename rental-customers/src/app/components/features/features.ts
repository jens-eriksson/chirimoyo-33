import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Feature } from '../../services/features';

@Component({
  selector: 'app-features',
  imports: [CommonModule],
  templateUrl: './features.html',
  styleUrl: './features.scss'
})
export class Features {
  @Input() features: Feature[] = [];
}
