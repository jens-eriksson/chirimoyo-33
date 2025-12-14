import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { DescriptionService, Description } from '../../../services/description';

@Component({
  selector: 'app-admin-description',
  imports: [CommonModule, FormsModule],
  templateUrl: './admin-description.html',
  styleUrl: './admin-description.scss'
})
export class AdminDescription implements OnInit {
  descriptionService = inject(DescriptionService);
  
  descriptionData: Description = {
    title: '',
    subtitle: '',
    description: '',
    footer: ''
  };
  loadingDescription = false;
  descriptionError = '';
  descriptionSuccess = '';
  descriptionLoading = false;

  ngOnInit() {
    this.loadDescription();
  }

  loadDescription() {
    this.loadingDescription = true;
    this.descriptionService.getDescription().subscribe({
      next: (data) => {
        this.descriptionData = { ...data };
        this.loadingDescription = false;
      },
      error: (err) => {
        console.error('Error loading description:', err);
        this.loadingDescription = false;
      }
    });
  }

  async saveDescription() {
    this.descriptionError = '';
    this.descriptionSuccess = '';
    this.descriptionLoading = true;

    try {
      await this.descriptionService.updateDescription(this.descriptionData);
      this.descriptionSuccess = 'Beskrivningen uppdaterades!';

      setTimeout(() => {
        this.descriptionSuccess = '';
      }, 3000);
    } catch (err: any) {
      this.descriptionError = 'Misslyckades: ' + (err.message || 'Okänt fel');
    } finally {
      this.descriptionLoading = false;
    }
  }
}
