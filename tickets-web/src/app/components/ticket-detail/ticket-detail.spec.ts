import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  standalone: true,
  selector: 'app-ticket-detail',
  imports: [CommonModule],
  template: `<div class="container py-3"><h3>Detalle de ticket</h3></div>`
})
export class TicketDetailComponent {}
