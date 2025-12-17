import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';
import { Storage, ref, uploadBytes, listAll, getDownloadURL, deleteObject } from '@angular/fire/storage';
import { ConfirmModal } from '../../confirm-modal/confirm-modal';

@Component({
  selector: 'app-admin-images',
  imports: [CommonModule, ConfirmModal, MatIconModule],
  templateUrl: './admin-images.html',
  styleUrl: './admin-images.scss'
})
export class AdminImages implements OnInit {
  storage = inject(Storage);
  
  activeTab: 'photos' | 'floor-plans' = 'photos';
  uploadingPhotos = false;
  uploadingFloorPlans = false;
  uploadError = '';
  uploadSuccess = '';
  photos: { url: string; name: string; path: string }[] = [];
  floorPlans: { url: string; name: string; path: string }[] = [];
  loadingImages = false;
  deletingImage = false;
  
  // Modal management
  showDeleteModal = false;
  imageToDelete: { path: string; type: 'photos' | 'floor-plans' } | null = null;

  ngOnInit() {
    this.loadImages();
  }

  switchTab(tab: 'photos' | 'floor-plans') {
    this.activeTab = tab;
  }

  async onPhotosSelected(event: Event) {
    const input = event.target as HTMLInputElement;
    if (!input.files || input.files.length === 0) return;

    this.uploadError = '';
    this.uploadSuccess = '';
    this.uploadingPhotos = true;

    try {
      const files = Array.from(input.files);
      let uploadedCount = 0;

      for (const file of files) {
        const timestamp = Date.now();
        const filename = `${timestamp}_${file.name}`;
        const storageRef = ref(this.storage, `photos/${filename}`);
        
        await uploadBytes(storageRef, file);
        uploadedCount++;
      }

      this.uploadingPhotos = false;
      this.uploadSuccess = `${uploadedCount} bild(er) uppladdade till Firebase Storage!`;
      
      // Clear the input
      input.value = '';
      
      // Reload images to show newly uploaded ones
      await this.loadImages();
    } catch (error) {
      console.error('Error uploading photos:', error);
      this.uploadingPhotos = false;
      this.uploadError = 'Fel vid bilduppladdning. Kontrollera konsolen för detaljer.';
    }
  }

  async onFloorPlansSelected(event: Event) {
    const input = event.target as HTMLInputElement;
    if (!input.files || input.files.length === 0) return;

    this.uploadError = '';
    this.uploadSuccess = '';
    this.uploadingFloorPlans = true;

    try {
      const files = Array.from(input.files);
      let uploadedCount = 0;

      for (const file of files) {
        const timestamp = Date.now();
        const filename = `${timestamp}_${file.name}`;
        const storageRef = ref(this.storage, `floor-plans/${filename}`);
        
        await uploadBytes(storageRef, file);
        uploadedCount++;
      }

      this.uploadingFloorPlans = false;
      this.uploadSuccess = `${uploadedCount} planlösning(ar) uppladdade till Firebase Storage!`;
      
      // Clear the input
      input.value = '';
      
      // Reload images to show newly uploaded ones
      await this.loadImages();
    } catch (error) {
      console.error('Error uploading floor plans:', error);
      this.uploadingFloorPlans = false;
      this.uploadError = 'Fel vid uppladdning av planlösningar. Kontrollera konsolen för detaljer.';
    }
  }

  async loadImages() {
    this.loadingImages = true;
    this.uploadError = '';
    this.uploadSuccess = '';

    try {
      // Load photos
      const photosRef = ref(this.storage, 'photos');
      const photosList = await listAll(photosRef);
      
      const photoPromises = photosList.items.map(async item => ({
        url: await getDownloadURL(item),
        name: item.name,
        path: item.fullPath
      }));
      this.photos = await Promise.all(photoPromises);

      // Load floor plans
      const floorPlansRef = ref(this.storage, 'floor-plans');
      const floorPlansList = await listAll(floorPlansRef);
      
      const floorPlanPromises = floorPlansList.items.map(async item => ({
        url: await getDownloadURL(item),
        name: item.name,
        path: item.fullPath
      }));
      this.floorPlans = await Promise.all(floorPlanPromises);

      this.loadingImages = false;
    } catch (error) {
      console.error('Error loading images:', error);
      this.uploadError = 'Fel vid laddning av bilder.';
      this.loadingImages = false;
    }
  }

  deleteImage(imagePath: string, category: 'photos' | 'floor-plans') {
    this.imageToDelete = { path: imagePath, type: category };
    this.showDeleteModal = true;
  }

  async onConfirmDelete() {
    if (!this.imageToDelete) return;

    this.deletingImage = true;
    const { path } = this.imageToDelete;

    try {
      const imageRef = ref(this.storage, path);
      await deleteObject(imageRef);
      this.uploadSuccess = 'Bilden raderades!';
      await this.loadImages();
    } catch (error) {
      console.error('Error deleting image:', error);
      this.uploadError = 'Fel vid radering av bild.';
    } finally {
      this.deletingImage = false;
      this.showDeleteModal = false;
      this.imageToDelete = null;
    }
  }

  onCancelDelete() {
    this.showDeleteModal = false;
    this.imageToDelete = null;
  }
}
