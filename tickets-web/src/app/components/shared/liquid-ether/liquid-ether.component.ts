// src/app/shared/liquid-ether/liquid-ether.component.ts
import {
  Component,
  ElementRef,
  Input,
  OnDestroy,
  AfterViewInit,
  ViewChild,
  ChangeDetectionStrategy,
} from '@angular/core';
import * as THREE from 'three';

@Component({
  selector: 'app-liquid-ether',
  standalone: true,
  template: `<div #host class="liquid-ether-host"></div>`,
  styles: [`
    :host, .liquid-ether-host {
      position: fixed;
      inset: 0;
      z-index: -1;            /* detrás de todo */
      pointer-events: none;   /* no bloquea clicks */
    }
    canvas { display: block; width: 100%; height: 100%; }
  `],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class LiquidEtherComponent implements AfterViewInit, OnDestroy {
  @ViewChild('host', { static: true }) host!: ElementRef<HTMLDivElement>;

  /* ===== Inputs (los más usados) ===== */
  @Input() colors: string[] = ['#5227FF', '#FF9FFC', '#B19EEF'];
  @Input() mouseForce = 20;
  @Input() cursorSize = 100;
  @Input() isViscous = false;
  @Input() viscous = 30;
  @Input() iterationsViscous = 32;
  @Input() iterationsPoisson = 32;
  @Input() resolution = 0.5;
  @Input() isBounce = false;
  @Input() autoDemo = true;
  @Input() autoSpeed = 0.5;
  @Input() autoIntensity = 2.2;
  @Input() takeoverDuration = 0.25;
  @Input() autoResumeDelay = 3000;
  @Input() autoRampDuration = 0.6;

  /** ===== Infraestructura mínima (renderer + sim) ===== */
  private renderer!: THREE.WebGLRenderer;
  private rafId: number | null = null;
  private resizeObs?: ResizeObserver;

  private scene!: THREE.Scene;
  private camera!: THREE.Camera;

  // fbos para simulación (velocidad/pressure simples)
  private velTexA!: THREE.WebGLRenderTarget;
  private velTexB!: THREE.WebGLRenderTarget;

  private plane!: THREE.Mesh<THREE.PlaneGeometry, THREE.RawShaderMaterial>;
  private palette!: THREE.DataTexture;

  private lastUserMove = performance.now();
  private autoPoint = new THREE.Vector2(0, 0);
  private pointer = new THREE.Vector2(0, 0);
  private pointerOld = new THREE.Vector2(0, 0);
  private pointerDiff = new THREE.Vector2();

  ngAfterViewInit(): void {
    this.initThree();
    this.initPalette();
    this.initMesh();
    this.initEvents();
    this.onResize();
    this.loop();
  }

  ngOnDestroy(): void {
    this.stop();
    this.resizeObs?.disconnect();
    try { this.renderer?.dispose(); } catch {}
  }

  /** ====== Inicialización ====== */
  private initThree() {
    this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    this.renderer.autoClear = false;
    this.renderer.setClearColor(0x000000, 0); // totalmente transparente
    this.host.nativeElement.prepend(this.renderer.domElement);

    this.scene = new THREE.Scene();
    this.camera = new THREE.Camera();

    const type = this.isIOS() ? THREE.HalfFloatType : THREE.FloatType;
    this.velTexA = new THREE.WebGLRenderTarget(2, 2, { type, depthBuffer: false, stencilBuffer: false });
    this.velTexB = new THREE.WebGLRenderTarget(2, 2, { type, depthBuffer: false, stencilBuffer: false });

    this.resizeObs = new ResizeObserver(() => this.onResize());
    this.resizeObs.observe(this.host.nativeElement);
  }

  private initPalette() {
    const arr = (this.colors?.length ? this.colors : ['#fff', '#fff']);
    const w = Math.max(arr.length, 2);
    const data = new Uint8Array(w * 4);
    for (let i = 0; i < w; i++) {
      const c = new THREE.Color(arr[Math.min(i, arr.length - 1)]);
      data[i*4+0] = Math.round(c.r * 255);
      data[i*4+1] = Math.round(c.g * 255);
      data[i*4+2] = Math.round(c.b * 255);
      data[i*4+3] = 255;
    }
    this.palette = new THREE.DataTexture(data, w, 1, THREE.RGBAFormat);
    this.palette.magFilter = THREE.LinearFilter;
    this.palette.minFilter = THREE.LinearFilter;
    this.palette.needsUpdate = true;
  }

  private initMesh() {
    const vert = `
      precision highp float;
      attribute vec3 position;
      varying vec2 vUv;
      void main(){
        vUv = position.xy * 0.5 + 0.5;
        gl_Position = vec4(position, 1.0);
      }
    `;

    // Sencillo "map" de velocidades a color con paleta
    const frag = `
      precision highp float;
      varying vec2 vUv;
      uniform sampler2D uVel;
      uniform sampler2D uPalette;
      void main(){
        vec2 vel = texture2D(uVel, vUv).xy;
        float k = clamp(length(vel), 0.0, 1.0);
        vec3 col = texture2D(uPalette, vec2(k, 0.5)).rgb;
        gl_FragColor = vec4(col, 1.0);
      }
    `;

    const mat = new THREE.RawShaderMaterial({
      vertexShader: vert,
      fragmentShader: frag,
      uniforms: {
        uVel: { value: this.velTexA.texture },
        uPalette: { value: this.palette }
      },
      transparent: true,
      depthWrite: false
    });

    this.plane = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), mat);
    this.scene.add(this.plane);
  }

  private initEvents() {
    const host = this.host.nativeElement;
    const onMove = (x: number, y: number) => {
      const rect = host.getBoundingClientRect();
      const nx = (x - rect.left) / rect.width;
      const ny = (y - rect.top) / rect.height;
      this.pointer.set(nx * 2 - 1, -(ny * 2 - 1));
      this.lastUserMove = performance.now();
    };
    host.addEventListener('mousemove', (e) => onMove(e.clientX, e.clientY));
    host.addEventListener('touchmove', (e) => {
      if (e.touches.length === 1) onMove(e.touches[0].clientX, e.touches[0].clientY);
    }, { passive: true });
  }

  /** Helper para uniforms (evita el warning TS4111) */
  private uni(name: string) {
    return (this.plane.material.uniforms as Record<string, THREE.IUniform>)[name];
  }

  /** ====== Bucle ====== */
  private loop = () => {
    this.rafId = requestAnimationFrame(this.loop);

    // Driver automático cuando el usuario está inactivo
    const idle = performance.now() - this.lastUserMove;
    if (this.autoDemo && idle > this.autoResumeDelay) {
      const t = performance.now() * 0.001 * this.autoSpeed;
      this.autoPoint.set(Math.sin(t) * 0.8, Math.cos(t * 0.7) * 0.8);
      this.pointer.lerp(this.autoPoint, 0.05);
    }

    this.pointerDiff.subVectors(this.pointer, this.pointerOld);
    this.pointerOld.copy(this.pointer);

    // Paso de “advección” ligero
    this.advectionStep();

    // render final
    this.render();
  };

  private advectionStep() {
    const t = performance.now() * 0.001;
    const shiftX = this.pointerDiff.x * this.mouseForce * 0.2;
    const shiftY = this.pointerDiff.y * this.mouseForce * 0.2;

    // Actualizar uniform con acceso por índice:
    this.uni('uVel').value = this.velTexA.texture;

    // ping-pong
    this.renderer.setRenderTarget(this.velTexB);
    this.renderer.render(this.scene, this.camera);

    // swap
    const tmp = this.velTexA;
    this.velTexA = this.velTexB;
    this.velTexB = tmp;

    // “agitar” un poco el color al ritmo del tiempo y del movimiento (offset existe en Texture)
    this.palette.offset.x += (shiftX + Math.sin(t) * 0.001);
    this.palette.offset.y += (shiftY + Math.cos(t * 0.6) * 0.001);
  }

  private render() {
    // Actualizar uniform con acceso por índice:
    this.uni('uVel').value = this.velTexA.texture;

    this.renderer.setRenderTarget(null);
    this.renderer.render(this.scene, this.camera);
  }

  /** ====== Util ====== */
  private onResize() {
    const el = this.host.nativeElement;
    const { width, height } = el.getBoundingClientRect();
    const pr = Math.min(window.devicePixelRatio || 1, 2);
    this.renderer.setPixelRatio(pr);
    this.renderer.setSize(width, height, false);

    const w = Math.max(1, Math.round(this.resolution * width * pr));
    const h = Math.max(1, Math.round(this.resolution * height * pr));
    this.velTexA.setSize(w, h);
    this.velTexB.setSize(w, h);
  }

  private stop() {
    if (this.rafId != null) cancelAnimationFrame(this.rafId);
    this.rafId = null;
  }

  private isIOS() {
    return /(iPad|iPhone|iPod)/i.test(navigator.userAgent);
  }
}
