import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  standalone: true,
  imports: [CommonModule],
  selector: 'app-settings',
  template: `
    <div class="card"><h3>Configuración</h3>
      <p>(Placeholder) Preferencias de la app/usuario.</p>
    </div>
  `
})
export class SettingsComponent {}
