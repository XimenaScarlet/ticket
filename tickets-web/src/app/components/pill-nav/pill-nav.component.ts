import { Component, Input, computed, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink } from '@angular/router';

export type PillNavItem = { label: string; href: string; ariaLabel?: string };

@Component({
  standalone: true,
  selector: 'app-pill-nav',
  imports: [CommonModule, RouterLink],
  templateUrl: './pill-nav.component.html',
  styleUrls: ['./pill-nav.component.scss'],
})
export class PillNavComponent {
  private router = inject(Router);

  @Input() logo = 'assets/logo.svg';
  @Input() logoAlt = 'Logo';
  @Input() items: PillNavItem[] = [];
  @Input() className = '';
  @Input() baseColor = '#ffffff';
  @Input() pillColor = '#060010';
  @Input() hoveredPillTextColor = '#ffffff';
  @Input() pillTextColor = '#ffffff';

  currentUrl = computed(() => this.router.url);
  isActive = (href: string) => this.currentUrl().startsWith(href);
}
