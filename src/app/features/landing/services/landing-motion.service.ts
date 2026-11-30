import { DOCUMENT } from '@angular/common';
import { Injectable, NgZone, OnDestroy, inject, signal } from '@angular/core';
import type { gsap as GsapStatic } from 'gsap';
import type { ScrollTrigger as ScrollTriggerStatic } from 'gsap/ScrollTrigger';
import type Lenis from 'lenis';

export interface ScrollTriggerHandle {
  kill(): void;
}

export interface ScrollTriggerConfig {
  trigger: Element;
  pin?: boolean;
  scrub?: boolean | number;
  start?: string;
  end?: string;
  onUpdate?: (self: { progress: number }) => void;
}

@Injectable({
  providedIn: 'root',
})
export class LandingMotionService implements OnDestroy {
  private readonly document = inject(DOCUMENT);
  private readonly ngZone = inject(NgZone);

  private readonly mediaQuery: MediaQueryList | null =
    typeof window !== 'undefined' && typeof window.matchMedia === 'function'
      ? window.matchMedia('(prefers-reduced-motion: reduce)')
      : null;

  private readonly _reducedMotion = signal<boolean>(this.mediaQuery?.matches ?? false);
  readonly reducedMotion = this._reducedMotion.asReadonly();

  private readonly _motionReady = signal<boolean>(false);
  readonly motionReady = this._motionReady.asReadonly();

  private gsapInstance: typeof GsapStatic | null = null;
  private scrollTriggerClass: typeof ScrollTriggerStatic | null = null;
  private lenis: Lenis | null = null;
  private tickerCallback: ((time: number) => void) | null = null;
  private scrollUnsubscribe: (() => void) | null = null;
  private initPromise: Promise<void> | null = null;
  private generation = 0;

  private readonly onMediaChange = (event: MediaQueryListEvent): void => {
    this._reducedMotion.set(event.matches);
    if (event.matches) {
      this.destroy();
    }
  };

  constructor() {
    this.mediaQuery?.addEventListener('change', this.onMediaChange);
  }

  /** Carga GSAP, ScrollTrigger y Lenis de forma diferida si no hay movimiento reducido. */
  init(): Promise<void> {
    if (this._reducedMotion()) {
      return Promise.resolve();
    }

    if (this.lenis && this.scrollTriggerClass) {
      this._motionReady.set(true);
      return Promise.resolve();
    }

    if (this.initPromise) {
      return this.initPromise;
    }

    const gen = ++this.generation;

    this.initPromise = this.ngZone.runOutsideAngular(async () => {
      try {
        const [gsapModule, stModule, lenisModule] = await Promise.all([
          import('gsap'),
          import('gsap/ScrollTrigger'),
          import('lenis'),
        ]);

        if (gen !== this.generation || this._reducedMotion()) {
          return;
        }

        const gsap = gsapModule.gsap ?? gsapModule.default;
        const ScrollTrigger = stModule.ScrollTrigger ?? stModule.default;
        const LenisCtor = lenisModule.default;

        gsap.registerPlugin(ScrollTrigger);

        const lenis = new LenisCtor({ autoRaf: false });
        const unsubscribe = lenis.on('scroll', ScrollTrigger.update);
        const tick = (t: number): void => {
          lenis.raf(t * 1000);
        };

        gsap.ticker.add(tick);
        gsap.ticker.lagSmoothing(0);

        this.gsapInstance = gsap;
        this.scrollTriggerClass = ScrollTrigger;
        this.lenis = lenis;
        this.scrollUnsubscribe = unsubscribe;
        this.tickerCallback = tick;

        this.ngZone.run(() => {
          this._motionReady.set(true);
        });
      } catch {
        if (gen === this.generation) {
          this.ngZone.run(() => {
            this._motionReady.set(false);
          });
        }
      } finally {
        if (gen === this.generation) {
          this.initPromise = null;
        }
      }
    });

    return this.initPromise;
  }

  /** Crea un ScrollTrigger usando la instancia cargada dinámicamente. */
  createScrollTrigger(config: ScrollTriggerConfig): ScrollTriggerHandle | null {
    if (!this.scrollTriggerClass || this._reducedMotion()) {
      return null;
    }
    return this.scrollTriggerClass.create(config);
  }

  /** Recalcula las posiciones de ScrollTrigger tras cambios diferidos de altura. */
  refresh(): void {
    this.scrollTriggerClass?.refresh();
  }

  /** Desplaza suavemente hacia un selector o elemento usando Lenis o scrollIntoView. */
  scrollTo(target: string | HTMLElement): void {
    if (this.lenis) {
      const normalized =
        typeof target === 'string' &&
        !target.startsWith('#') &&
        !target.startsWith('.') &&
        this.document.getElementById(target)
          ? `#${target}`
          : target;
      this.lenis.scrollTo(normalized);
      return;
    }

    const element =
      typeof target === 'string'
        ? target.startsWith('#') || target.startsWith('.')
          ? this.document.querySelector(target)
          : this.document.getElementById(target) ?? this.document.querySelector(target)
        : target;

    element?.scrollIntoView({
      behavior: this._reducedMotion() ? 'auto' : 'smooth',
    });
  }

  /** Libera todos los ScrollTriggers, destruye Lenis y remueve el ticker de GSAP. */
  destroy(): void {
    this.generation++;
    this.initPromise = null;

    if (this._motionReady()) {
      this._motionReady.set(false);
    }

    if (this.scrollTriggerClass) {
      for (const trigger of this.scrollTriggerClass.getAll()) {
        trigger.kill();
      }
    }

    if (this.scrollUnsubscribe) {
      this.scrollUnsubscribe();
      this.scrollUnsubscribe = null;
    }

    if (this.lenis) {
      this.lenis.destroy();
      this.lenis = null;
    }

    if (this.gsapInstance && this.tickerCallback) {
      this.gsapInstance.ticker.remove(this.tickerCallback);
    }

    this.tickerCallback = null;
    this.scrollTriggerClass = null;
    this.gsapInstance = null;
  }

  ngOnDestroy(): void {
    this.mediaQuery?.removeEventListener('change', this.onMediaChange);
    this.destroy();
  }
}
