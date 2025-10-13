import { Component } from '@angular/core';
import { NgParticlesModule } from 'ng-particles';
import type { Engine, ISourceOptions } from 'tsparticles-engine';

@Component({
  selector: 'app-particles-bg',
  standalone: true,
  imports: [NgParticlesModule],            // <-- importa el Módulo, no el Component
  styles: [`
    :host{
      position: fixed; inset:0; z-index:0;
      pointer-events:none;
    }
    ng-particles{ width:100%; height:100%; display:block; }
  `],
  template: `
    <ng-particles
      [id]="'bg-particles'"
      [options]="options"
      [particlesInit]="particlesInit">
    </ng-particles>
  `
})
export class ParticlesBgComponent {
  // Cargar el engine (preset slim, ligero)
  particlesInit = async (engine: Engine) => {
    const { loadSlim } = await import('tsparticles-slim');
    await loadSlim(engine);
  };

  options: ISourceOptions = {
    background: { color: { value: 'transparent' } },
    detectRetina: true,
    fpsLimit: 60,
    particles: {
      number: { value: 200, density: { enable: true, area: 1200 } },
      color: { value: ['#ffffff', '#ffffff'] },
      size: { value: { min: 1, max: 2 } },
      opacity: { value: 0.7 },
      move: { enable: true, speed: 0.1, outModes: { default: 'out' } },
      links: { enable: false }
    },
    interactivity: {
      events: { onHover: { enable: true, mode: 'attract' }, resize: true },
      modes: { attract: { distance: 120, duration: 0.2 } }
    }
  };
}
