import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink, RouterLinkActive } from '@angular/router';

export type PillNavItem = { label: string; href: string; ariaLabel?: string };

@Component({
  selector: 'app-pill-nav',
  standalone: true,
  imports: [CommonModule, RouterLink, RouterLinkActive],
  templateUrl: './pill-nav.component.html',
  styleUrls: ['./pill-nav.component.scss'],
})
export class PillNavComponent {
  @Input() logo = '';
  @Input() logoAlt = 'Logo';
  @Input() items: PillNavItem[] = [];
  @Input() baseColor = '#ffffff';
  @Input() pillColor = '#5b4df5';
  @Input() hoveredPillTextColor = '#ffffff';
  @Input() pillTextColor = '#ffffff';
}
