// src/app/shared/liquid-ether/liquid-ether.component.ts
import {
  Component, ElementRef, Input, OnDestroy, AfterViewInit, ViewChild, ChangeDetectionStrategy
} from '@angular/core';
import * as THREE from 'three';

@Component({
  selector: 'app-liquid-ether',
  standalone: true,
  template: `<div #host class="liquid-ether-host"></div>`,
  styles: [`
    :host, .liquid-ether-host {
      position: fixed;  /* <- full screen y detrás */
      inset: 0;
      z-index: -1;
      pointer-events: none;
    }
    canvas { display: block; width: 100%; height: 100%; }
  `],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class LiquidEtherComponent implements AfterViewInit, OnDestroy {
  @ViewChild('host', { static: true }) host!: ElementRef<HTMLDivElement>;

  @Input() colors: string[] = ['#5227FF', '#FF9FFC', '#B19EEF'];
  @Input() mouseForce = 20;
  @Input() cursorSize = 100;
  @Input() isViscous = false;
  @Input() viscous = 30;
  @Input() iterationsViscous = 32;
  @Inpu
