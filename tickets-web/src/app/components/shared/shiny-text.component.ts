// src/app/shared/shiny-text.component.ts
import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-shiny-text',
  standalone: true,
  template: `<span class="shiny-text" [class.disabled]="disabled" [style.--shine-speed]="speed + 's'"><ng-content></ng-content></span>`
})
export class ShinyTextComponent {
  @Input() disabled = false;
  @Input() speed = 3;
}
