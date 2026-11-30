import {
  AfterViewInit,
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  NgZone,
  OnDestroy,
  computed,
  effect,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import {
  BENEFICIOS_ROTACION,
  ROTACION_CONTENT,
  ROTACION_FRAMES,
  ROTACION_PATHS,
} from '../../landing.content';
import {
  LandingMotionService,
  ScrollTriggerHandle,
} from '../../services/landing-motion.service';
import {
  calloutIndexForProgress,
  frameIndexForProgress,
  framePath,
} from '../../utils/frames';

@Component({
  selector: 'app-landing-rotacion',
  standalone: true,
  templateUrl: './rotacion.component.html',
  styleUrl: './rotacion.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LandingRotacionComponent implements AfterViewInit, OnDestroy {
  private readonly motion = inject(LandingMotionService);
  private readonly ngZone = inject(NgZone);

  readonly rotacionSection = viewChild.required<ElementRef<HTMLElement>>('rotacionSection');
  readonly stageRef = viewChild<ElementRef<HTMLElement>>('stageRef');
  readonly rotacionCanvas = viewChild<ElementRef<HTMLCanvasElement>>('rotacionCanvas');

  readonly content = ROTACION_CONTENT;
  readonly beneficios = BENEFICIOS_ROTACION;

  readonly isMobileViewport = signal<boolean>(
    typeof window !== 'undefined' ? window.innerWidth < 768 : false
  );
  readonly activeCallout = signal<number>(0);

  readonly isInteractive = computed<boolean>(
    () => !this.motion.reducedMotion() && this.motion.motionReady()
  );

  readonly baseDir = computed<string>(() =>
    this.isMobileViewport() ? ROTACION_PATHS.mobile : ROTACION_PATHS.desktop
  );

  readonly fallbackSrc = computed<string>(() => framePath(this.baseDir(), 0));

  private preloadObserver: IntersectionObserver | null = null;
  private resizeObserver: ResizeObserver | null = null;
  private scrollTriggerHandle: ScrollTriggerHandle | null = null;
  private rafId: number | null = null;

  private frames: (HTMLImageElement | null)[] = new Array<HTMLImageElement | null>(
    ROTACION_FRAMES
  ).fill(null);
  private lastAvailableImage: HTMLImageElement | null = null;
  private preloadedDir: string | null = null;
  private preloadToken = 0;
  private targetFrameIndex = 0;
  private lastDrawnIndex = -1;
  private forceRedraw = false;
  private dpr = 1;
  private viewReady = false;
  private destroyed = false;

  constructor() {
    effect(() => {
      const interactive = this.isInteractive();
      const canvasEl = this.rotacionCanvas()?.nativeElement;
      const stageEl = this.stageRef()?.nativeElement;

      if (!this.viewReady) {
        return;
      }

      if (interactive && canvasEl && stageEl) {
        this.setupInteractiveStage(stageEl, canvasEl);
      } else {
        this.teardownInteractiveStage();
      }
    });

    effect(() => {
      const dir = this.baseDir();
      if (this.viewReady && this.isInteractive() && this.preloadedDir !== null && this.preloadedDir !== dir) {
        void this.preloadFrames(dir);
      }
    });
  }

  ngAfterViewInit(): void {
    this.viewReady = true;

    this.ensurePreloadObserver();

    if (this.isInteractive()) {
      const canvasEl = this.rotacionCanvas()?.nativeElement;
      const stageEl = this.stageRef()?.nativeElement;
      if (canvasEl && stageEl) {
        this.setupInteractiveStage(stageEl, canvasEl);
      }
    }
  }

  private setupInteractiveStage(
    stageEl: HTMLElement,
    canvasEl: HTMLCanvasElement
  ): void {
    this.teardownInteractiveStage();
    this.updateCanvasSize(stageEl, canvasEl);

    if (typeof ResizeObserver !== 'undefined') {
      this.resizeObserver = new ResizeObserver(() => {
        const nextMobile =
          typeof window !== 'undefined' ? window.innerWidth < 768 : false;
        if (nextMobile !== this.isMobileViewport()) {
          this.isMobileViewport.set(nextMobile);
        }
        this.updateCanvasSize(stageEl, canvasEl);
        this.forceRedraw = true;
        this.scheduleDraw();
      });
      this.resizeObserver.observe(stageEl);
    }

    this.ensurePreloadObserver();

    const sectionEl = this.rotacionSection().nativeElement;
    this.scrollTriggerHandle = this.motion.createScrollTrigger({
      trigger: sectionEl,
      pin: true,
      scrub: true,
      start: 'top top',
      end: '+=300%',
      onUpdate: (self) => {
        const nextFrame = frameIndexForProgress(self.progress, ROTACION_FRAMES);
        const nextCallout = calloutIndexForProgress(
          self.progress,
          this.beneficios.length
        );

        if (nextCallout >= 0 && nextCallout !== this.activeCallout()) {
          this.ngZone.run(() => {
            this.activeCallout.set(nextCallout);
          });
        }

        if (nextFrame !== this.targetFrameIndex) {
          this.targetFrameIndex = nextFrame;
          this.scheduleDraw();
        }
      },
    });

    this.forceRedraw = true;
    this.scheduleDraw();
  }

  /**
   * Arma el observer que dispara la precarga cuando la sección está a una pantalla de distancia.
   * Sin IntersectionObserver precarga directamente. No hace nada con movimiento reducido.
   */
  private ensurePreloadObserver(): void {
    if (
      this.destroyed ||
      this.motion.reducedMotion() ||
      this.preloadObserver !== null ||
      this.preloadedDir !== null
    ) {
      return;
    }

    if (typeof IntersectionObserver === 'undefined') {
      void this.preloadFrames(this.baseDir());
      return;
    }

    this.preloadObserver = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          this.disconnectPreloadObserver();
          void this.preloadFrames(this.baseDir());
        }
      },
      { rootMargin: '100% 0px' }
    );
    this.preloadObserver.observe(this.rotacionSection().nativeElement);
  }

  private disconnectPreloadObserver(): void {
    this.preloadObserver?.disconnect();
    this.preloadObserver = null;
  }

  private teardownInteractiveStage(): void {
    if (this.motion.reducedMotion()) {
      // Modo estático: ni observer pendiente ni descargas en curso.
      this.disconnectPreloadObserver();
      this.preloadToken++;
      this.preloadedDir = null;
    }
    this.scrollTriggerHandle?.kill();
    this.scrollTriggerHandle = null;
    this.resizeObserver?.disconnect();
    this.resizeObserver = null;
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
  }

  private updateCanvasSize(
    stageEl: HTMLElement,
    canvasEl: HTMLCanvasElement
  ): void {
    const rect = stageEl.getBoundingClientRect();
    const width = Math.max(1, Math.round(rect.width || window.innerWidth || 1280));
    const height = Math.max(1, Math.round(rect.height || window.innerHeight || 720));
    this.dpr = Math.min(typeof window !== 'undefined' ? window.devicePixelRatio || 1 : 1, 2);
    canvasEl.width = Math.round(width * this.dpr);
    canvasEl.height = Math.round(height * this.dpr);
  }

  private async preloadFrames(dir: string): Promise<void> {
    if (this.preloadedDir === dir || this.destroyed || this.motion.reducedMotion()) {
      return;
    }
    this.preloadedDir = dir;
    const token = ++this.preloadToken;
    this.frames = new Array<HTMLImageElement | null>(ROTACION_FRAMES).fill(null);
    this.lastAvailableImage = null;
    this.lastDrawnIndex = -1;

    await this.loadFrame(dir, 0, token);

    const concurrency = 6;
    let cursor = 1;
    const worker = async (): Promise<void> => {
      while (cursor < ROTACION_FRAMES && token === this.preloadToken && !this.destroyed) {
        const index = cursor++;
        await this.loadFrame(dir, index, token);
      }
    };

    await Promise.all(Array.from({ length: concurrency }, () => worker()));
  }

  private async loadFrame(dir: string, index: number, token: number): Promise<void> {
    if (token !== this.preloadToken || this.destroyed || typeof Image === 'undefined') {
      return;
    }

    const img = new Image();
    img.decoding = 'async';
    img.src = framePath(dir, index);

    try {
      if (!img.complete) {
        await new Promise<void>((resolve, reject) => {
          img.onload = () => resolve();
          img.onerror = () => reject(new Error('frame load error'));
        });
      }
      if (typeof img.decode === 'function') {
        await img.decode();
      }
    } catch {
      return;
    }

    if (token !== this.preloadToken || this.destroyed) {
      return;
    }

    this.frames[index] = img;
    this.lastAvailableImage = img;

    if (
      index === this.targetFrameIndex ||
      this.lastDrawnIndex === -1 ||
      Math.abs(index - this.targetFrameIndex) <
        Math.abs(this.lastDrawnIndex - this.targetFrameIndex)
    ) {
      this.forceRedraw = true;
      this.scheduleDraw();
    }
  }

  private scheduleDraw(): void {
    if (this.rafId !== null || this.destroyed) {
      return;
    }

    this.ngZone.runOutsideAngular(() => {
      this.rafId = requestAnimationFrame(() => {
        this.rafId = null;
        this.drawCurrentFrame();
      });
    });
  }

  private drawCurrentFrame(): void {
    if (!this.forceRedraw && this.targetFrameIndex === this.lastDrawnIndex) {
      return;
    }

    const canvas = this.rotacionCanvas()?.nativeElement;
    if (!canvas) {
      return;
    }

    const ctx = canvas.getContext('2d');
    if (!ctx) {
      return;
    }

    const exact = this.frames[this.targetFrameIndex];
    const fallbackIndex = exact ? -1 : this.findFallbackIndex(this.targetFrameIndex);
    const img =
      exact ??
      (fallbackIndex >= 0 ? this.frames[fallbackIndex] : null) ??
      this.lastAvailableImage;

    if (!img) {
      return;
    }

    const cw = canvas.width;
    const ch = canvas.height;
    const iw = img.naturalWidth || img.width;
    const ih = img.naturalHeight || img.height;

    if (cw === 0 || ch === 0 || iw === 0 || ih === 0) {
      return;
    }

    // Fondo del mismo negro que los frames, para que no se note la costura.
    ctx.clearRect(0, 0, cw, ch);
    ctx.fillStyle = '#0d0c0b';
    ctx.fillRect(0, 0, cw, ch);

    // En móvil, contain al ancho con el saco en el tercio superior; en escritorio, cover centrado.
    const mobile = this.isMobileViewport();
    const scale = mobile
      ? Math.min(cw / iw, ch / ih)
      : Math.max(cw / iw, ch / ih);
    const drawW = iw * scale;
    const drawH = ih * scale;
    const dx = (cw - drawW) / 2;
    const dy = mobile
      ? Math.max(0, ch / 3 - drawH / 2)
      : (ch - drawH) / 2;

    ctx.drawImage(img, dx, dy, drawW, drawH);

    // Índice realmente dibujado: si fue un frame de respaldo, los vecinos que lleguen luego
    // más cerca del objetivo provocan redibujo.
    this.lastDrawnIndex = exact
      ? this.targetFrameIndex
      : fallbackIndex >= 0
        ? fallbackIndex
        : this.frames.indexOf(img);
    this.forceRedraw = false;
  }

  private findFallbackIndex(target: number): number {
    for (let offset = 1; offset < ROTACION_FRAMES; offset++) {
      const prev = target - offset;
      if (prev >= 0 && this.frames[prev]) {
        return prev;
      }
      const next = target + offset;
      if (next < ROTACION_FRAMES && this.frames[next]) {
        return next;
      }
    }
    return -1;
  }

  ngOnDestroy(): void {
    this.destroyed = true;
    this.preloadToken++;
    this.disconnectPreloadObserver();
    this.teardownInteractiveStage();
  }
}
