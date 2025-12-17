import { Injectable } from '@angular/core';

export interface CachedImage {
  url: string;
  path: string;
  lastModified: string; // ISO timestamp from Firebase
}

interface CachedImages {
  images: CachedImage[];
  timestamp: number;
}

@Injectable({
  providedIn: 'root'
})
export class ImageCacheService {
  getCachedImages(category: string): CachedImage[] | null {
    const cacheKey = `image-cache-${category}`;
    const cached = localStorage.getItem(cacheKey);
    
    if (!cached) {
      return null;
    }

    try {
      const data: CachedImages = JSON.parse(cached);
      return data.images;
    } catch (error) {
      console.error('Error parsing cached images:', error);
      localStorage.removeItem(cacheKey);
      return null;
    }
  }

  setCachedImages(category: string, images: CachedImage[]): void {
    const cacheKey = `image-cache-${category}`;
    const data: CachedImages = {
      images,
      timestamp: Date.now()
    };
    
    try {
      localStorage.setItem(cacheKey, JSON.stringify(data));
    } catch (error) {
      console.error('Error caching images:', error);
    }
  }

  // Check if cached image is still valid by comparing metadata
  isCachedImageValid(cachedImage: CachedImage, currentLastModified: string): boolean {
    return cachedImage.lastModified === currentLastModified;
  }

  clearCache(category?: string): void {
    if (category) {
      localStorage.removeItem(`image-cache-${category}`);
    } else {
      // Clear all image caches
      ['photos', 'floor-plans'].forEach(cat => {
        localStorage.removeItem(`image-cache-${cat}`);
      });
    }
  }
}
