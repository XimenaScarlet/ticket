import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ToastService, Toast } from '../../services/toast.service';

@Component({
  standalone: true,
  selector: 'app-toast-container',
  imports: [CommonModule],
  template: `
  <div class="toast-wrap">
    <div *ngFor="let t of items"
         class="toast"
         [class.success]="t.type==='success'"
         [class.error]="t.type==='error'"
         [class.info]="t.type==='info'">
      <span>{{ t.text }}</span>
      <button type="button" (click)="toast.remove(t.id)">✕</button>
    </div>
  </div>
  `,
  styles: [`
    .toast-wrap { position: fixed; top: 16px; right: 16px; display: grid; gap: 8px; z-index: 2000; }
    .toast { background:#111827; color:#fff; border-radius:10px; padding:10px 12px; display:flex; gap:10px; align-items:center; box-shadow:0 8px 24px rgba(0,0,0,.25); }
    .toast.success { background:#065f46; }
    .toast.error { background:#7f1d1d; }
    .toast.info { background:#1f2937; }
    .toast button { background:transparent; color:inherit; border:0; cursor:pointer; font-size:14px; }
  `]
})
export class ToastContainerComponent {
  toast = inject(ToastService);

  // Getter tipado para el template (evita “unknown”)
  get items(): Toast[] {
    return this.toast.toasts();
  }
}
