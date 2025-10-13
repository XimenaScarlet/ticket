import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';
import { Ticket } from '../models/ticket.model';

@Injectable({ providedIn: 'root' })
export class TicketsService {
  private http = inject(HttpClient);
  private base = '/api/tickets';

  getAll(): Promise<Ticket[]> {
    return firstValueFrom(this.http.get<Ticket[]>(this.base));
  }

  getById(id: number): Promise<Ticket> {
    return firstValueFrom(this.http.get<Ticket>(`${this.base}/${id}`));
  }

  create(body: Partial<Ticket>): Promise<Ticket> {
    return firstValueFrom(this.http.post<Ticket>(this.base, body));
  }

  update(id: number, body: Partial<Ticket>): Promise<void> {
    return firstValueFrom(this.http.put<void>(`${this.base}/${id}`, body));
  }

  delete(id: number): Promise<void> {
    return firstValueFrom(this.http.delete<void>(`${this.base}/${id}`));
  }
}
