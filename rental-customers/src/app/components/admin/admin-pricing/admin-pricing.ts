import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatInputModule } from '@angular/material/input';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { provideNativeDateAdapter } from '@angular/material/core';
import { PricingService, PriceRule } from '../../../services/pricing';

@Component({
  selector: 'app-admin-pricing',
  imports: [CommonModule, FormsModule, MatDatepickerModule, MatInputModule, MatFormFieldModule, MatIconModule],
  providers: [provideNativeDateAdapter()],
  templateUrl: './admin-pricing.html',
  styleUrl: './admin-pricing.scss'
})
export class AdminPricing implements OnInit {
  pricingService = inject(PricingService);
  
  priceRules: PriceRule[] = [];
  loadingPriceRules = false;
  showPriceRuleForm = false;
  editingPriceRule: PriceRule | null = null;
  priceRuleError = '';
  priceRuleSuccess = '';
  priceRuleLoading = false;
  
  newPriceRule: {
    name: string;
    startDate: Date | null;
    endDate: Date | null;
    dailyRate: number;
  } = {
    name: '',
    startDate: null,
    endDate: null,
    dailyRate: 0
  };

  ngOnInit() {
    this.loadPriceRules();
  }

  loadPriceRules() {
    this.loadingPriceRules = true;
    this.pricingService.getPriceRules().subscribe({
      next: (rules) => {
        this.priceRules = rules;
        this.loadingPriceRules = false;
      },
      error: (err) => {
        console.error('Error loading price rules:', err);
        this.priceRuleError = 'Fel vid laddning av priser';
        this.loadingPriceRules = false;
      }
    });
  }

  togglePriceRuleForm() {
    this.showPriceRuleForm = !this.showPriceRuleForm;
    if (!this.showPriceRuleForm) {
      this.editingPriceRule = null;
      this.resetPriceRuleForm();
    }
  }

  editPriceRule(rule: PriceRule) {
    this.editingPriceRule = rule;
    this.newPriceRule = {
      name: rule.name,
      startDate: new Date(rule.startDate),
      endDate: new Date(rule.endDate),
      dailyRate: rule.dailyRate
    };
    this.showPriceRuleForm = true;
  }

  resetPriceRuleForm() {
    this.newPriceRule = {
      name: '',
      startDate: null,
      endDate: null,
      dailyRate: 0
    };
    this.priceRuleError = '';
    this.priceRuleSuccess = '';
  }

  async createPriceRule() {
    this.priceRuleError = '';
    this.priceRuleSuccess = '';
    
    if (!this.newPriceRule.name || !this.newPriceRule.startDate || !this.newPriceRule.endDate || !this.newPriceRule.dailyRate) {
      this.priceRuleError = 'Vänligen fyll i alla fält';
      return;
    }

    if (this.newPriceRule.startDate > this.newPriceRule.endDate) {
      this.priceRuleError = 'Startdatum måste vara före slutdatum';
      return;
    }

    this.priceRuleLoading = true;

    try {
      const ruleData = {
        name: this.newPriceRule.name,
        startDate: this.newPriceRule.startDate.toISOString().split('T')[0],
        endDate: this.newPriceRule.endDate.toISOString().split('T')[0],
        dailyRate: this.newPriceRule.dailyRate
      };

      await this.pricingService.createPriceRule(ruleData);
      this.priceRuleSuccess = 'Prisregel skapad!';
      this.resetPriceRuleForm();
      this.showPriceRuleForm = false;

      setTimeout(() => {
        this.priceRuleSuccess = '';
      }, 3000);
    } catch (err: any) {
      this.priceRuleError = 'Misslyckades: ' + (err.message || 'Okänt fel');
    } finally {
      this.priceRuleLoading = false;
    }
  }

  async updatePriceRule() {
    if (!this.editingPriceRule?.id) return;

    this.priceRuleError = '';
    this.priceRuleSuccess = '';
    
    if (!this.newPriceRule.name || !this.newPriceRule.startDate || !this.newPriceRule.endDate || !this.newPriceRule.dailyRate) {
      this.priceRuleError = 'Vänligen fyll i alla fält';
      return;
    }

    if (this.newPriceRule.startDate > this.newPriceRule.endDate) {
      this.priceRuleError = 'Startdatum måste vara före slutdatum';
      return;
    }

    this.priceRuleLoading = true;

    try {
      const ruleData = {
        name: this.newPriceRule.name,
        startDate: this.newPriceRule.startDate.toISOString().split('T')[0],
        endDate: this.newPriceRule.endDate.toISOString().split('T')[0],
        dailyRate: this.newPriceRule.dailyRate
      };

      await this.pricingService.updatePriceRule(this.editingPriceRule.id, ruleData);
      this.priceRuleSuccess = 'Prisregel uppdaterad!';
      this.resetPriceRuleForm();
      this.showPriceRuleForm = false;
      this.editingPriceRule = null;

      setTimeout(() => {
        this.priceRuleSuccess = '';
      }, 3000);
    } catch (err: any) {
      this.priceRuleError = 'Misslyckades: ' + (err.message || 'Okänt fel');
    } finally {
      this.priceRuleLoading = false;
    }
  }

  async deletePriceRule(id: string) {
    if (!confirm('Är du säker på att du vill radera denna prisregel?')) {
      return;
    }

    try {
      await this.pricingService.deletePriceRule(id);
      this.priceRuleSuccess = 'Prisregel raderad!';
      
      setTimeout(() => {
        this.priceRuleSuccess = '';
      }, 3000);
    } catch (err: any) {
      this.priceRuleError = 'Misslyckades: ' + (err.message || 'Okänt fel');
    }
  }
}
