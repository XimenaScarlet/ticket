// src/app/components/tickets-old/tickets-old.component.ts
import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { TicketsService } from '../../services/tickets.service';
import { Ticket } from '../../models/ticket.model';

@Component({
  standalone: true,
  selector: 'app-tickets-old',
  imports: [CommonModule, RouterLink],
  templateUrl: './tickets-old.component.html',
  styleUrls: ['./tickets-old.component.scss']
})
export class TicketsOldComponent {
  private srv = inject(TicketsService);
  loading = true;
  error = '';
  tickets: Ticket[] = [];

  async ngOnInit() {
    try {
      this.tickets = await this.srv.getAll();
    } catch (e: any) {
      this.error = e?.message || 'No se pudo cargar el historial.';
    } finally {
      this.loading = false;
    }
  }
}
