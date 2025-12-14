import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DescriptionService, Description as DescriptionData } from '../../services/description';

@Component({
  selector: 'app-description',
  imports: [CommonModule],
  templateUrl: './description.html',
  styleUrl: './description.scss'
})
export class Description implements OnInit {
  descriptionService = inject(DescriptionService);
  descriptionData: DescriptionData = {
    title: 'Välkommen till Calle Chirimoyo 33 i Fuengirola',
    subtitle: 'Ditt perfekta semesterhem på spanska solkusten',
    description: 'Upplev autentiskt spanskt boende i vår vackra semesterbostad. Perfekt för familjer och grupper som söker en minnesvärd vistelse i en lugn, solig miljö.'
  };

  ngOnInit() {
    this.descriptionService.getDescription().subscribe(data => {
      this.descriptionData = data;
    });
  }
}
