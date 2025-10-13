import { Component, inject, Input } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { TicketsService } from '../../services/tickets.service';

@Component({
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  template: `<!-- tu template -->`,
})
export class TicketFormComponent {
  @Input() id?: number;

  private svc = inject<TicketsService>(TicketsService);
  private fb  = inject(FormBuilder);

  form = this.fb.group({
    titulo: ['', Validators.required],
    descripcion: [''],
    estado: ['Abierto', Validators.required],
    prioridad: [3, [Validators.min(1), Validators.max(5)] as any],
  });

  async ngOnInit() {
    if (this.id) {
      const t = await this.svc.getById(this.id);
      this.form.patchValue({
        titulo: t.titulo,
        descripcion: t.descripcion,
        estado: t.estado,
        prioridad: t.prioridad,
      });
    }
  }
}
