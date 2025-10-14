// src/app/tickets/tickets-list/tickets-list.component.ts
import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { RouterLink, Router } from '@angular/router';

import { TicketsService } from '../../services/tickets.service';
import { AuthService } from '../../services/auth.service';
import { Ticket } from '../../models/ticket.model';

// ✅ Importa los componentes standalone que usas en la plantilla
import { LiquidEtherComponent } from '../../shared/liquid-ether/liquid-ether.component';
import { PillNavComponent, PillNavItem } from '../../components/pill-nav/pill-nav.component';

type UiEstado = 'Abierto' | 'EnProgreso' | 'Cerrado';
type Popup = { type: 'success' | 'error'; text: string };

@Component({
  selector: 'app-tickets-list',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    RouterLink,
    LiquidEtherComponent,   // ⬅️ requerido por <app-liquid-ether>
    PillNavComponent        // ⬅️ requerido por <app-pill-nav>
  ],
  templateUrl: './tickets-list.component.html',
  styleUrls: ['./tickets-list.component.scss'],
})
export class TicketsListComponent implements OnInit {
  private svc    = inject<TicketsService>(TicketsService);
  private fb     = inject(FormBuilder);
  private auth   = inject(AuthService);
  private router = inject(Router);

  loading = signal(false);
  error   = signal<string | null>(null);
  tickets = signal<Ticket[]>([]);

  popup = signal<Popup | null>(null);
  private popupTimer: any;
  closePopup() { this.popup.set(null); clearTimeout(this.popupTimer); }
  private showPopup(p: Popup) {
    this.popup.set(p);
    clearTimeout(this.popupTimer);
    this.popupTimer = setTimeout(() => this.closePopup(), 2600);
  }

  showModal = signal(false);
  form = this.fb.group({
    requestType: ['Reissue Request', Validators.required],
    pnr: ['', Validators.required],
    passenger: ['', Validators.required],
    ticketNumber: [''],
    reissueReason: ['Voluntary Reissue', Validators.required],
    changeDate: [''],
    flightNo: [''],
    remarks: [''],
    prioridad: [3, [Validators.min(1), Validators.max(5)] as any],
  });

  showEdit = signal(false);
  editingId: number | null = null;
  editForm = this.fb.group({
    estado: <UiEstado>'Abierto',
    prioridad: [3, [Validators.min(1), Validators.max(5)] as any],
  });

  // ✅ Items de la PillNav que pediste
  navItems: PillNavItem[] = [
    { label: 'Logo',         href: '/tickets' },
    { label: 'Perfil',       href: '/profile' },
    { label: 'Knowledge',    href: '/knowledge' },
    { label: 'Dispositivos', href: '/devices' },
    { label: 'Buscar',       href: '/search' },
  ];

  ngOnInit(): void { this.load(); }

  async load() {
    try {
      this.loading.set(true);
      const data = await this.svc.getAll();
      this.tickets.set(
        [...data].sort((a,b) => new Date(b.creadoEn).getTime() - new Date(a.creadoEn).getTime())
      );
    } catch (e) {
      console.error(e);
      this.error.set('No se pudo cargar el historial.');
      this.showPopup({ type: 'error', text: 'No se pudo cargar el historial.' });
    } finally { this.loading.set(false); }
  }

  abrirModal()  { this.showModal.set(true); }
  cerrarModal() { this.showModal.set(false); }

  async submitTicket() {
    if (this.form.invalid) return;
    this.loading.set(true); this.error.set(null);
    const v = this.form.value;
    const body: Partial<Ticket> = {
      titulo: `${v.requestType} • ${v.pnr || 'PNR'}`,
      descripcion:
        `Pasajero: ${v.passenger || '-'}\n` +
        `Ticket: ${v.ticketNumber || '-'}\n` +
        `Motivo: ${v.reissueReason || '-'}\n` +
        `Cambio: ${v.changeDate || '-'}\n` +
        `Vuelo: ${v.flightNo || '-'}\n` +
        `Notas: ${v.remarks || '-'}`,
      estado: 'Abierto',
      prioridad: Number(v.prioridad ?? 3),
    };

    try {
      await this.svc.create(body);
      this.form.reset({
        requestType: 'Reissue Request', pnr: '', passenger: '', ticketNumber: '',
        reissueReason: 'Voluntary Reissue', changeDate: '', flightNo: '', remarks: '', prioridad: 3,
      });
      await this.load();
      this.cerrarModal();
      this.showPopup({ type: 'success', text: 'Ticket creado' });
    } catch (e: any) {
      console.error(e);
      this.showPopup({ type: 'error', text: e?.status===401 ? 'Sesión vencida.' : 'No se pudo crear.' });
    } finally { this.loading.set(false); }
  }

  abrirEditar(t: Ticket) {
    this.editingId = t.id!;
    this.editForm.patchValue({
      estado: (t.estado as UiEstado) ?? 'Abierto',
      prioridad: t.prioridad ?? 3,
    });
    this.showEdit.set(true);
  }
  cerrarEditar() { this.showEdit.set(false); this.editingId = null; }

  async guardarEdicion() {
    if (!this.editingId || this.editForm.invalid) return;
    this.loading.set(true);
    try {
      const v = this.editForm.value;
      await this.svc.update(this.editingId, {
        estado: v.estado as UiEstado,
        prioridad: Number(v.prioridad ?? 3),
      });
      await this.load();
      this.cerrarEditar();
      this.showPopup({ type: 'success', text: 'Ticket actualizado' });
    } catch (e) {
      console.error(e);
      this.showPopup({ type: 'error', text: 'No se pudo actualizar.' });
    } finally { this.loading.set(false); }
  }

  badgeClass(estado: UiEstado | string) {
    const e = (estado as string) || '';
    if (e === 'Abierto')    return 'badge warn';
    if (e === 'EnProgreso') return 'badge info';
    if (e === 'Cerrado')    return 'badge success';
    return 'badge';
  }

  logout() {
    this.auth.logout();
    this.router.navigate(['/login']);
  }
}
