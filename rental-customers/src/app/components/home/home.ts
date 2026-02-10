import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Features } from '../features/features';
import { Map } from '../map/map';
import { Footer } from '../footer/footer';
import { FeaturesService, Feature } from '../../services/features';
import { ImageGallery } from '../image-gallery/image-gallery';

@Component({
  selector: 'app-home',
  imports: [CommonModule, ImageGallery, Features, Map, Footer],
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
