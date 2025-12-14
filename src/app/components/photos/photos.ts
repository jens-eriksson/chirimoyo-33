import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Storage, ref, listAll, getDownloadURL } from '@angular/fire/storage';

@Component({
  selector: 'app-photos',
  imports: [CommonModule],
  templateUrl: './photos.html',
  styleUrl: './photos.scss'
})
export class Photos implements OnInit {
  storage = inject(Storage);
  images: string[] = [];
  floorPlans: string[] = [];
  selectedImage: string = '';
  currentIndex: number = 0;
  currentCategory: 'images' | 'floor-plans' = 'images';
  viewMode: 'slideshow' | 'grid' = 'slideshow';
  isLoading: boolean = true;

  async ngOnInit() {
    await Promise.all([
      this.loadImages(),
      this.loadFloorPlans()
    ]);
    this.switchCategory('images');
    this.isLoading = false;
  }

  async loadImages() {
    try {
      const storageRef = ref(this.storage, 'photos');
      const result = await listAll(storageRef);
      
      const urlPromises = result.items.map(item => getDownloadURL(item));
      this.images = await Promise.all(urlPromises);
    } catch (error) {
      console.error('Error loading images from Storage:', error);
      this.images = [];
    }
  }

  async loadFloorPlans() {
    try {
      const storageRef = ref(this.storage, 'floor-plans');
      const result = await listAll(storageRef);
      
      const urlPromises = result.items.map(item => getDownloadURL(item));
      this.floorPlans = await Promise.all(urlPromises);
    } catch (error) {
      console.error('Error loading floor plans from Storage:', error);
      this.floorPlans = [];
    }
  }

  switchCategory(category: 'images' | 'floor-plans') {
    this.currentCategory = category;
    const source = category === 'images' ? this.images : this.floorPlans;
    if (source.length > 0) {
      this.currentIndex = 0;
      this.selectedImage = source[0];
    }
  }

  getCurrentImages(): string[] {
    return this.currentCategory === 'images' ? this.images : this.floorPlans;
  }

  selectImage(image: string, index: number) {
    this.selectedImage = image;
    this.currentIndex = index;
  }

  nextImage() {
    const currentImages = this.getCurrentImages();
    this.currentIndex = (this.currentIndex + 1) % currentImages.length;
    this.selectedImage = currentImages[this.currentIndex];
  }

  prevImage() {
    const currentImages = this.getCurrentImages();
    this.currentIndex = (this.currentIndex - 1 + currentImages.length) % currentImages.length;
    this.selectedImage = currentImages[this.currentIndex];
  }

  toggleViewMode(mode: 'slideshow' | 'grid') {
    this.viewMode = mode;
  }
}
