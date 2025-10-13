import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  standalone: true,
  imports: [CommonModule],
  selector: 'app-agents',
  template: `
    <div class="card"><h3>Agentes</h3>
      <p>(Placeholder) Lista de usuarios/agentes que pueden crear tickets.</p>
    </div>
  `
})
export class AgentsComponent {}
