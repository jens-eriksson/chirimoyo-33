import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DescriptionService, Description } from '../../services/description';

@Component({
  selector: 'app-footer',
  imports: [CommonModule],
  templateUrl: './footer.html',
  styleUrl: './footer.scss'
})
export class Footer implements OnInit {
  descriptionService = inject(DescriptionService);
  footerData: Partial<Description> = {};
  currentYear = new Date().getFullYear();

  ngOnInit() {
    this.descriptionService.getDescription().subscribe({
      next: (data) => {
        this.footerData = {
          footer: data.footer
        };
      },
      error: (err) => console.error('Error loading footer data:', err)
    });
  }
}
