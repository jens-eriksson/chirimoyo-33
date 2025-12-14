import { Injectable, inject } from '@angular/core';
import { Firestore, collection, getDocs, doc, setDoc, updateDoc, deleteDoc } from '@angular/fire/firestore';
import { Observable, from, map } from 'rxjs';

export interface Feature {
  id?: string;
  icon: string;
  title: string;
  description: string;
  order: number;
}

@Injectable({
  providedIn: 'root',
})
export class FeaturesService {
  private firestore = inject(Firestore);

  getFeatures(): Observable<Feature[]> {
    const featuresCollection = collection(this.firestore, 'features');
    return from(getDocs(featuresCollection)).pipe(
      map(snapshot => {
        const features = snapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data()
        } as Feature));
        return features.sort((a, b) => a.order - b.order);
      })
    );
  }

  async addFeature(feature: Omit<Feature, 'id'>): Promise<void> {
    const featuresCollection = collection(this.firestore, 'features');
    const newDocRef = doc(featuresCollection);
    await setDoc(newDocRef, feature);
  }

  async updateFeature(id: string, feature: Partial<Feature>): Promise<void> {
    const featureDoc = doc(this.firestore, `features/${id}`);
    await updateDoc(featureDoc, feature);
  }

  async deleteFeature(id: string): Promise<void> {
    const featureDoc = doc(this.firestore, `features/${id}`);
    await deleteDoc(featureDoc);
  }
}
