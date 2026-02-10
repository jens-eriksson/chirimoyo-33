import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { Storage, ref, listAll, getDownloadURL, getMetadata } from '@angular/fire/storage';
import { ImageCacheService, CachedImage } from '../../services/image-cache';

@Component({
  selector: 'app-image-gallery',
  imports: [CommonModule],
  templateUrl: './image-gallery.html',
  styleUrl: './image-gallery.scss'
})
export class ImageGallery implements OnInit {
  storage = inject(Storage);
  router = inject(Router);
  cacheService = inject(ImageCacheService);
  images: string[] = [];
  floorPlans: string[] = [];
  selectedImage: string = '';
  currentIndex: number = 0;
  currentCategory: 'images' | 'floor-plans' = 'images';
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
      
      // Get cached images with metadata
      const cached = this.cacheService.getCachedImages('photos');
      const cachedMap = new Map(cached?.map(img => [img.path, img]) || []);
      
      // Fetch metadata for all images to check for updates
      const metadataPromises = result.items.map(async item => {
        const metadata = await getMetadata(item);
        return {
          item,
          path: item.fullPath,
          lastModified: metadata.updated
        };
      });
      
      const metadataResults = await Promise.all(metadataPromises);
      
      // Separate images into cached (valid) and needs-download
      const validCached: CachedImage[] = [];
      const needsDownload: typeof metadataResults = [];
      
      metadataResults.forEach(({ item, path, lastModified }) => {
        const cachedImage = cachedMap.get(path);
        if (cachedImage && this.cacheService.isCachedImageValid(cachedImage, lastModified)) {
          validCached.push(cachedImage);
        } else {
          needsDownload.push({ item, path, lastModified });
        }
      });
      
      // Download URLs only for images that changed or aren't cached
      const newImagePromises = needsDownload.map(async ({ item, path, lastModified }) => {
        const url = await getDownloadURL(item);
        return { url, path, lastModified };
      });
      
      const newImages = await Promise.all(newImagePromises);
      
      // Combine valid cached images with newly downloaded ones
      const allImages = [...validCached, ...newImages];
      this.images = allImages.map(img => img.url);
      
      // Update cache with all current images
      this.cacheService.setCachedImages('photos', allImages);
    } catch (error) {
      console.error('Error loading images from Storage:', error);
      this.images = [];
    }
  }

  async loadFloorPlans() {
    try {
      const storageRef = ref(this.storage, 'floor-plans');
      const result = await listAll(storageRef);
      
      // Get cached images with metadata
      const cached = this.cacheService.getCachedImages('floor-plans');
      const cachedMap = new Map(cached?.map(img => [img.path, img]) || []);
      
      // Fetch metadata for all images to check for updates
      const metadataPromises = result.items.map(async item => {
        const metadata = await getMetadata(item);
        return {
          item,
          path: item.fullPath,
          lastModified: metadata.updated
        };
      });
      
      const metadataResults = await Promise.all(metadataPromises);
      
      // Separate images into cached (valid) and needs-download
      const validCached: CachedImage[] = [];
      const needsDownload: typeof metadataResults = [];
      
      metadataResults.forEach(({ item, path, lastModified }) => {
        const cachedImage = cachedMap.get(path);
        if (cachedImage && this.cacheService.isCachedImageValid(cachedImage, lastModified)) {
          validCached.push(cachedImage);
        } else {
          needsDownload.push({ item, path, lastModified });
        }
      });
      
      // Download URLs only for images that changed or aren't cached
      const newImagePromises = needsDownload.map(async ({ item, path, lastModified }) => {
        const url = await getDownloadURL(item);
        return { url, path, lastModified };
      });
      
      const newImages = await Promise.all(newImagePromises);
      
      // Combine valid cached images with newly downloaded ones
      const allImages = [...validCached, ...newImages];
      this.floorPlans = allImages.map(img => img.url);
      
      // Update cache with all current images
      this.cacheService.setCachedImages('floor-plans', allImages);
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
    this.preloadAdjacentImages();
  }

  nextImage() {
    const currentImages = this.getCurrentImages();
    this.currentIndex = (this.currentIndex + 1) % currentImages.length;
    this.selectedImage = currentImages[this.currentIndex];
    this.preloadAdjacentImages();
  }

  prevImage() {
    const currentImages = this.getCurrentImages();
    this.currentIndex = (this.currentIndex - 1 + currentImages.length) % currentImages.length;
    this.selectedImage = currentImages[this.currentIndex];
    this.preloadAdjacentImages();
  }

  private preloadAdjacentImages() {
    const currentImages = this.getCurrentImages();
    const nextIndex = (this.currentIndex + 1) % currentImages.length;
    const prevIndex = (this.currentIndex - 1 + currentImages.length) % currentImages.length;
    
    // Preload next and previous images
    [currentImages[nextIndex], currentImages[prevIndex]].forEach(url => {
      if (url) {
        const img = new Image();
        img.src = url;
      }
    });
  }

  openGallery() {
    this.router.navigate(['/all-images']);
  }
}
