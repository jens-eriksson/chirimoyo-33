import { Injectable, inject } from '@angular/core';
import { Firestore, doc, getDoc, setDoc, onSnapshot } from '@angular/fire/firestore';
import { Observable, from } from 'rxjs';

export interface Description {
  title: string;
  subtitle: string;
  description: string;
  footer?: string;
}

@Injectable({
  providedIn: 'root'
})
export class DescriptionService {
  private firestore = inject(Firestore);
  private readonly DESCRIPTION_DOC_ID = 'main';

  getDescription(): Observable<Description> {
    const descRef = doc(this.firestore, 'description', this.DESCRIPTION_DOC_ID);
    
    return new Observable(observer => {
      const unsubscribe = onSnapshot(descRef, 
        (docSnap) => {
          if (docSnap.exists()) {
            observer.next(docSnap.data() as Description);
          } else {
            // Return default values if document doesn't exist
            observer.next({
              title: 'Välkommen till Calle Chirimoyo 33 i Fuengirola',
              subtitle: 'Ditt perfekta semesterhem på spanska solkusten',
              description: 'Upplev autentiskt spanskt boende i vår vackra semesterbostad. Perfekt för familjer och grupper som söker en minnesvärd vistelse i en lugn, solig miljö.',
              footer: 'Telefon: +34 123 456 789\nE-post: info@chirimoyo33.com\nAdress: Calle Chirimoyo 33, Fuengirola, España'
            });
          }
        },
        (error) => {
          observer.error(error);
        }
      );
      
      return () => unsubscribe();
    });
  }

  async updateDescription(description: Description): Promise<void> {
    const descRef = doc(this.firestore, 'description', this.DESCRIPTION_DOC_ID);
    await setDoc(descRef, description);
  }
}
