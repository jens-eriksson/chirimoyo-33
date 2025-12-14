import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { PricingService, PriceRule } from '../../../services/pricing';

@Component({
  selector: 'app-admin-pricing',
  imports: [CommonModule, FormsModule],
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
  
  newPriceRule = {
    name: '',
    startDate: '',
    endDate: '',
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
      startDate: rule.startDate,
      endDate: rule.endDate,
      dailyRate: rule.dailyRate
    };
    this.showPriceRuleForm = true;
  }

  resetPriceRuleForm() {
    this.newPriceRule = {
      name: '',
      startDate: '',
      endDate: '',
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
      await this.pricingService.createPriceRule(this.newPriceRule);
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
      await this.pricingService.updatePriceRule(this.editingPriceRule.id, this.newPriceRule);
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
