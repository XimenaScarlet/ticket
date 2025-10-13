import { Injectable, signal } from '@angular/core';

export type ToastType = 'success' | 'error' | 'info';

export interface Toast {
  id: number;
  text: string;
  type: ToastType;
}

@Injectable({ providedIn: 'root' })
export class ToastService {
  private _toasts = signal<Toast[]>([]);
  private _id = 1;

  /** Lista de toasts para el template */
  toasts(): Toast[] {
    return this._toasts();
    // (si prefieres Signal en el template: this._toasts(); pero mantener este getter evita 'unknown')
  }

  /** Agrega toast genérico */
  push(text: string, type: ToastType = 'info') {
    const t: Toast = { id: this._id++, text, type };
    this._toasts.update(list => [t, ...list]);
    // Auto-remove a los 4s
    setTimeout(() => this.remove(t.id), 4000);
  }

  /** Helpers */
  success(text: string) { this.push(text, 'success'); }
  error(text: string)   { this.push(text, 'error'); }
  info(text: string)    { this.push(text, 'info'); }

  /** Quita un toast por id */
  remove(id: number) {
    this._toasts.update(list => list.filter(t => t.id !== id));
  }

  /** Limpia todos */
  clear() {
    this._toasts.set([]);
  }
}
