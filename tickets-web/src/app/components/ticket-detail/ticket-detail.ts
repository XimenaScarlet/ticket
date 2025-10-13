import { Component, inject } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { CommonModule } from '@angular/common';
import { TicketsService } from '../../services/tickets.service';
import { Ticket } from '../../models/ticket.model';

@Component({
  standalone: true,
  imports: [CommonModule],
  template: `
    <ng-container *ngIf="ticket">
      <h2>{{ ticket.titulo }}</h2>
      <pre>{{ ticket | json }}</pre>
    </ng-container>
  `,
})
export class TicketDetailComponent {
  private api = inject<TicketsService>(TicketsService);
  private route = inject(ActivatedRoute);

  ticket?: Ticket;

  async ngOnInit() {
    const id = Number(this.route.snapshot.paramMap.get('id'));
    if (id) this.ticket = await this.api.getById(id);
  }
}
