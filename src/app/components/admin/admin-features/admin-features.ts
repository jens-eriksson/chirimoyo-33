import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';
import { FeaturesService, Feature } from '../../../services/features';
import { ConfirmModal } from '../../confirm-modal/confirm-modal';

@Component({
  selector: 'app-admin-features',
  imports: [CommonModule, FormsModule, MatIconModule, ConfirmModal],
  templateUrl: './admin-features.html',
  styleUrl: './admin-features.scss'
})
export class AdminFeatures implements OnInit {
  featuresService = inject(FeaturesService);
  
  features: Feature[] = [];
  loadingFeatures = false;
  showFeatureForm = false;
  editingFeature: Feature | null = null;
  featureError = '';
  featureSuccess = '';
  featureLoading = false;

  showDeleteFeatureModal = false;
  featureToDelete: Feature | null = null;
  
  newFeature = {
    icon: '',
    title: '',
    description: '',
    order: 0
  };

  ngOnInit() {
    this.loadFeatures();
  }

  loadFeatures() {
    this.loadingFeatures = true;
    this.featuresService.getFeatures().subscribe({
      next: (features) => {
        this.features = features;
        this.loadingFeatures = false;
      },
      error: (err) => {
        console.error('Error loading features:', err);
        this.loadingFeatures = false;
      }
    });
  }

  toggleFeatureForm() {
    this.showFeatureForm = !this.showFeatureForm;
    if (!this.showFeatureForm) {
      this.editingFeature = null;
      this.newFeature = { icon: '', title: '', description: '', order: 0 };
      this.featureError = '';
      this.featureSuccess = '';
    }
  }

  editFeature(feature: Feature) {
    this.editingFeature = feature;
    this.newFeature = {
      icon: feature.icon,
      title: feature.title,
      description: feature.description,
      order: feature.order
    };
    this.showFeatureForm = true;
  }

  async saveFeature() {
    this.featureError = '';
    this.featureSuccess = '';
    this.featureLoading = true;

    try {
      if (this.editingFeature) {
        // Update existing feature
        await this.featuresService.updateFeature(this.editingFeature.id!, this.newFeature);
        this.featureSuccess = 'Egenskapen uppdaterades!';
      } else {
        // Create new feature
        await this.featuresService.addFeature(this.newFeature);
        this.featureSuccess = 'Egenskapen skapades!';
      }

      this.newFeature = { icon: '', title: '', description: '', order: 0 };
      this.editingFeature = null;
      this.showFeatureForm = false;
      this.loadFeatures();

      setTimeout(() => {
        this.featureSuccess = '';
      }, 3000);
    } catch (err: any) {
      this.featureError = 'Misslyckades: ' + (err.message || 'Okänt fel');
    } finally {
      this.featureLoading = false;
    }
  }

  async deleteFeature(feature: Feature) {
    this.featureToDelete = feature;
    this.showDeleteFeatureModal = true;
  }

  async onConfirmDeleteFeature() {
    if (!this.featureToDelete) return;

    try {
      await this.featuresService.deleteFeature(this.featureToDelete.id!);
      this.featureSuccess = 'Egenskapen raderades!';
      this.loadFeatures();

      setTimeout(() => {
        this.featureSuccess = '';
      }, 3000);
    } catch (err: any) {
      this.featureError = 'Misslyckades: ' + (err.message || 'Okänt fel');
    } finally {
      this.showDeleteFeatureModal = false;
      this.featureToDelete = null;
    }
  }

  onCancelDeleteFeature() {
    this.showDeleteFeatureModal = false;
    this.featureToDelete = null;
  }
}
