import { Injectable, inject } from '@angular/core';
import { Firestore, collection, doc, setDoc, deleteDoc, Timestamp, onSnapshot, query, getDocs } from '@angular/fire/firestore';
import { Observable } from 'rxjs';

export interface PriceRule {
  id?: string;
  name: string;
  startDate: string; // YYYY-MM-DD format
  endDate: string; // YYYY-MM-DD format
  dailyRate: number;
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
}

@Injectable({
  providedIn: 'root'
})
export class PricingService {
  private firestore = inject(Firestore);
  private priceRulesCollection = collection(this.firestore, 'priceRules');

  getPriceRules(): Observable<PriceRule[]> {
    const q = query(this.priceRulesCollection);
    return new Observable(observer => {
      const unsubscribe = onSnapshot(q, 
        snapshot => {
          const rules: PriceRule[] = [];
          snapshot.forEach(doc => {
            rules.push({ id: doc.id, ...doc.data() } as PriceRule);
          });
          observer.next(rules.sort((a, b) => a.startDate.localeCompare(b.startDate)));
        },
        error => {
          observer.error(error);
        }
      );
      return () => unsubscribe();
    });
  }

  async createPriceRule(priceRule: Omit<PriceRule, 'id' | 'createdAt' | 'updatedAt'>): Promise<void> {
    // Check for overlaps
    await this.checkForOverlap(priceRule.startDate, priceRule.endDate);
    
    const id = doc(this.priceRulesCollection).id;
    const newPriceRule = {
      ...priceRule,
      createdAt: Timestamp.now(),
      updatedAt: Timestamp.now()
    };
    await setDoc(doc(this.firestore, 'priceRules', id), newPriceRule);
  }

  async updatePriceRule(id: string, priceRule: Partial<PriceRule>): Promise<void> {
    // Check for overlaps (excluding the current rule being updated)
    if (priceRule.startDate && priceRule.endDate) {
      await this.checkForOverlap(priceRule.startDate, priceRule.endDate, id);
    }
    
    const updatedPriceRule = {
      ...priceRule,
      updatedAt: Timestamp.now()
    };
    await setDoc(doc(this.firestore, 'priceRules', id), updatedPriceRule, { merge: true });
  }

  async deletePriceRule(id: string): Promise<void> {
    await deleteDoc(doc(this.firestore, 'priceRules', id));
  }

  /**
   * Check if a date range overlaps with existing price rules
   */
  private async checkForOverlap(startDate: string, endDate: string, excludeId?: string): Promise<void> {
    const q = query(this.priceRulesCollection);
    const snapshot = await getDocs(q);
    
    snapshot.forEach(docSnap => {
      // Skip the rule being updated
      if (excludeId && docSnap.id === excludeId) {
        return;
      }
      
      const existingRule = docSnap.data() as PriceRule;
      
      // Check if date ranges overlap
      // Two ranges overlap if: start1 <= end2 AND start2 <= end1
      if (startDate <= existingRule.endDate && existingRule.startDate <= endDate) {
        throw new Error(`Datumintervallet överlappar med befintlig prisregel: ${existingRule.name} (${existingRule.startDate} till ${existingRule.endDate})`);
      }
    });
  }

  /**
   * Calculate the total price for a date range based on applicable price rules
   */
  calculatePrice(startDate: Date, endDate: Date, priceRules: PriceRule[]): number {
    let totalPrice = 0;
    const currentDate = new Date(startDate);
    
    while (currentDate <= endDate) {
      const dateStr = this.formatDate(currentDate);
      
      // Find applicable price rule for this date
      const applicableRule = priceRules.find(rule => 
        dateStr >= rule.startDate && dateStr <= rule.endDate
      );
      
      if (applicableRule) {
        totalPrice += applicableRule.dailyRate;
      }
      
      // Move to next day
      currentDate.setDate(currentDate.getDate() + 1);
    }
    
    return totalPrice;
  }

  /**
   * Get the number of nights between two dates
   */
  getNights(startDate: Date, endDate: Date): number {
    const diffTime = Math.abs(endDate.getTime() - startDate.getTime());
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  }

  private formatDate(date: Date): string {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }
}
