import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { Photos } from '../photos/photos';
import { Features } from '../features/features';
import { Map } from '../map/map';
import { Description } from '../description/description';
import { Footer } from '../footer/footer';
import { FeaturesService, Feature } from '../../services/features';

@Component({
  selector: 'app-home',
  imports: [CommonModule, Photos, Features, Map, Description, Footer],
  templateUrl: './home.html',
  styleUrl: './home.scss'
})
export class Home implements OnInit {
  featuresService = inject(FeaturesService);
  features: Feature[] = [];

  ngOnInit() {
    this.featuresService.getFeatures().subscribe(features => {
      this.features = features;
    });
  }
}
