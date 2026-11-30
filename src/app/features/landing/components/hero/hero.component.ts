import {
  AfterViewInit,
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  NgZone,
  OnDestroy,
  effect,
  inject,
  viewChild,
} from '@angular/core';
import { HERO_CONTENT, HERO_MEDIA, WHATSAPP } from '../../landing.content';
import { LandingMotionService } from '../../services/landing-motion.service';
import { MENSAJE_GENERAL, buildWhatsappUrl } from '../../utils/whatsapp';

interface EmberParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  life: number;
  maxLife: number;
  phase: number;
  freq: number;
  tone: 'brasa' | 'ambar' | 'hueso';
}

type NavigatorWithConnection = Navigator & {
  connection?: {
    saveData?: boolean;
  };
};

const PULSE_PERIOD_SEC = 2.4;

@Component({
  selector: 'app-landing-hero',
  standalone: true,
  templateUrl: './hero.component.html',
  styleUrl: './hero.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LandingHeroComponent implements AfterViewInit, OnDestroy {
  private readonly motion = inject(LandingMotionService);
  private readonly ngZone = inject(NgZone);

  readonly heroSection = viewChild.required<ElementRef<HTMLElement>>('heroSection');
  readonly heroVideo = viewChild.required<ElementRef<HTMLVideoElement>>('heroVideo');
  readonly emberCanvas = viewChild.required<ElementRef<HTMLCanvasElement>>('emberCanvas');

  readonly content = HERO_CONTENT;
  readonly media = HERO_MEDIA;
  readonly whatsappUrl = buildWhatsappUrl(WHATSAPP, MENSAJE_GENERAL);

  private intersectionObserver: IntersectionObserver | null = null;
  private resizeObserver: ResizeObserver | null = null;
  private rafId: number | null = null;
  private isVisible = true;
  private initialized = false;
  private destroyed = false;

  private width = 0;
  private height = 0;
  private dpr = 1;
  private particles: EmberParticle[] = [];
  private lastTimestamp = 0;
  private elapsedSec = 0;
  private lastPulseIndex = -1;

  private readonly onVisibilityChange = (): void => {
    this.syncPlayback();
  };

  constructor() {
    effect(() => {
      const reduced = this.motion.reducedMotion();
      if (!this.initialized) {
        return;
      }
      if (reduced) {
        this.stopCanvasLoop();
        this.pauseVideo();
        this.drawStaticEmbers();
      } else {
        this.syncPlayback();
      }
    });
  }

  ngAfterViewInit(): void {
    this.initialized = true;
    const sectionEl = this.heroSection().nativeElement;

    this.resizeCanvas();

    if (typeof ResizeObserver !== 'undefined') {
      this.resizeObserver = new ResizeObserver(() => {
        this.resizeCanvas();
        if (this.motion.reducedMotion()) {
          this.drawStaticEmbers();
        }
      });
      this.resizeObserver.observe(sectionEl);
    }

    if (typeof IntersectionObserver !== 'undefined') {
      this.intersectionObserver = new IntersectionObserver(
        (entries) => {
          const entry = entries[entries.length - 1];
          this.isVisible = entry ? entry.isIntersecting : true;
          this.syncPlayback();
        },
        { threshold: 0.05 }
      );
      this.intersectionObserver.observe(sectionEl);
    }

    if (typeof document !== 'undefined') {
      document.addEventListener('visibilitychange', this.onVisibilityChange);
    }

    if (this.motion.reducedMotion()) {
      this.drawStaticEmbers();
    } else {
      this.syncPlayback();
    }
  }

  scrollToProducts(): void {
    this.motion.scrollTo('#productos');
  }

  private syncPlayback(): void {
    if (this.destroyed) {
      return;
    }

    const docHidden = typeof document !== 'undefined' && document.hidden;
    const reduced = this.motion.reducedMotion();
    const saveData =
      typeof navigator !== 'undefined' &&
      (navigator as NavigatorWithConnection).connection?.saveData === true;

    if (this.isVisible && !docHidden && !reduced && !saveData) {
      this.playVideo();
    } else {
      this.pauseVideo();
    }

    if (reduced) {
      this.stopCanvasLoop();
      this.drawStaticEmbers();
      return;
    }

    if (this.isVisible && !docHidden) {
      this.startCanvasLoop();
    } else {
      this.stopCanvasLoop();
    }
  }

  private playVideo(): void {
    const video = this.heroVideo().nativeElement;
    video.muted = true;
    if (video.paused) {
      video.play().catch(() => {
        // Silencioso si el navegador bloquea reproducción automática; queda el poster.
      });
    }
  }

  private pauseVideo(): void {
    const video = this.heroVideo().nativeElement;
    if (!video.paused) {
      video.pause();
    }
  }

  private maxParticleCount(): number {
    if (typeof window !== 'undefined' && window.innerWidth < 768) {
      return 45;
    }
    return 110;
  }

  private resizeCanvas(): void {
    const section = this.heroSection().nativeElement;
    const canvas = this.emberCanvas().nativeElement;
    const rect = section.getBoundingClientRect();

    this.width = Math.max(1, Math.round(rect.width || window.innerWidth || 375));
    this.height = Math.max(1, Math.round(rect.height || window.innerHeight || 667));
    this.dpr = Math.min(typeof window !== 'undefined' ? window.devicePixelRatio || 1 : 1, 2);

    canvas.width = Math.round(this.width * this.dpr);
    canvas.height = Math.round(this.height * this.dpr);

    this.syncParticlePool();
  }

  private syncParticlePool(): void {
    const targetCount = this.maxParticleCount();
    if (this.particles.length > targetCount) {
      this.particles.length = targetCount;
    }
    while (this.particles.length < targetCount) {
      const p = this.createParticle(true);
      this.particles.push(p);
    }
  }

  private createParticle(initialSpread: boolean): EmberParticle {
    const roll = Math.random();
    const tone: EmberParticle['tone'] =
      roll > 0.88 ? 'hueso' : roll > 0.42 ? 'ambar' : 'brasa';

    const maxLife = 2.2 + Math.random() * 2.8;
    return {
      x: Math.random() * this.width,
      y: initialSpread
        ? this.height * (0.45 + Math.random() * 0.55)
        : this.height * (0.9 + Math.random() * 0.12),
      vx: (Math.random() - 0.35) * 14,
      vy: -(24 + Math.random() * 52),
      size: 1 + Math.random() * 2.4,
      life: initialSpread ? Math.random() * maxLife : 0,
      maxLife,
      phase: Math.random() * Math.PI * 2,
      freq: 2 + Math.random() * 4.5,
      tone,
    };
  }

  private startCanvasLoop(): void {
    if (this.rafId !== null || this.motion.reducedMotion()) {
      return;
    }

    this.lastTimestamp = 0;
    this.ngZone.runOutsideAngular(() => {
      const step = (timestamp: number): void => {
        if (this.destroyed || this.motion.reducedMotion()) {
          this.rafId = null;
          return;
        }
        const dt =
          this.lastTimestamp === 0
            ? 0.016
            : Math.min(0.05, (timestamp - this.lastTimestamp) / 1000);
        this.lastTimestamp = timestamp;
        this.updateAndDraw(dt);
        this.rafId = requestAnimationFrame(step);
      };
      this.rafId = requestAnimationFrame(step);
    });
  }

  private stopCanvasLoop(): void {
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
  }

  private drawStaticEmbers(): void {
    this.elapsedSec = 0.35;
    this.drawFrame(0.35);
  }

  private updateAndDraw(dt: number): void {
    this.elapsedSec += dt;

    const pulseIndex = Math.floor(this.elapsedSec / PULSE_PERIOD_SEC);
    const pulsePhase = (this.elapsedSec % PULSE_PERIOD_SEC) / PULSE_PERIOD_SEC;
    const puffStrength = this.computePuffStrength(pulsePhase);

    if (pulseIndex !== this.lastPulseIndex) {
      this.lastPulseIndex = pulseIndex;
      this.triggerDiagonalBurst();
    }

    for (let i = 0; i < this.particles.length; i++) {
      const p = this.particles[i];
      p.life += dt;
      if (p.life >= p.maxLife || p.y < -12 || p.x > this.width + 24) {
        this.particles[i] = this.createParticle(false);
        continue;
      }

      const diagonalWind = puffStrength * 65;
      p.vx += (Math.sin(this.elapsedSec * p.freq + p.phase) * 8 + diagonalWind) * dt;
      p.vy -= puffStrength * 38 * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
    }

    this.drawFrame(puffStrength);
  }

  private computePuffStrength(cycleProgress: number): number {
    if (cycleProgress > 0.42) {
      return 0;
    }
    const t = cycleProgress / 0.42;
    return Math.sin(t * Math.PI) * Math.exp(-t * 1.4);
  }

  private triggerDiagonalBurst(): void {
    const burstLimit = Math.ceil(this.particles.length * 0.28);
    let kicked = 0;
    for (let i = 0; i < this.particles.length && kicked < burstLimit; i++) {
      const p = this.particles[i];
      if (p.y > this.height * 0.65) {
        p.vx += 42 + Math.random() * 58;
        p.vy -= 28 + Math.random() * 44;
        kicked++;
      }
    }
  }

  private drawFrame(puffStrength: number): void {
    const canvas = this.emberCanvas().nativeElement;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      return;
    }

    ctx.save();
    ctx.scale(this.dpr, this.dpr);
    ctx.clearRect(0, 0, this.width, this.height);

    // Cama de brasas inferior con resplandor que aviva en cada soplido.
    // El degradado cubre todo el canvas y su radio exterior nunca supera la
    // distancia al borde superior: llega a alpha 0 antes de cualquier borde,
    // así que no aparece una línea horizontal ni en el pico del soplido.
    const bedHeight = Math.max(120, this.height * 0.3);
    const glowAlpha = 0.24 + puffStrength * 0.32;
    const centerY = this.height + 16;
    const outerRadius = Math.max(
      1,
      Math.min(Math.max(this.width * 0.72, bedHeight), centerY)
    );
    const innerRadius = Math.min(
      Math.max(1, this.width * 0.05),
      outerRadius * 0.9
    );
    const bedGradient = ctx.createRadialGradient(
      this.width * 0.45,
      centerY,
      innerRadius,
      this.width * 0.48,
      centerY,
      outerRadius
    );
    bedGradient.addColorStop(0, `rgba(242, 163, 58, ${glowAlpha.toFixed(3)})`);
    bedGradient.addColorStop(0.35, `rgba(255, 90, 31, ${(glowAlpha * 0.72).toFixed(3)})`);
    bedGradient.addColorStop(0.7, `rgba(226, 64, 28, ${(glowAlpha * 0.35).toFixed(3)})`);
    bedGradient.addColorStop(1, 'rgba(13, 12, 11, 0)');

    ctx.fillStyle = bedGradient;
    ctx.fillRect(0, 0, this.width, this.height);

    // Chispas ascendentes con parpadeo
    for (let i = 0; i < this.particles.length; i++) {
      const p = this.particles[i];
      const lifeRatio = p.life / p.maxLife;
      const fade = Math.sin(Math.min(1, lifeRatio) * Math.PI);
      const flicker = 0.65 + 0.35 * Math.sin(this.elapsedSec * p.freq * 2.2 + p.phase);
      const alpha = Math.max(0, Math.min(1, fade * flicker * (0.72 + puffStrength * 0.28)));

      if (alpha <= 0.02) {
        continue;
      }

      if (p.tone === 'hueso') {
        ctx.fillStyle = `rgba(242, 237, 230, ${alpha.toFixed(3)})`;
      } else if (p.tone === 'ambar') {
        ctx.fillStyle = `rgba(242, 163, 58, ${alpha.toFixed(3)})`;
      } else {
        ctx.fillStyle = `rgba(255, 90, 31, ${alpha.toFixed(3)})`;
      }

      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
  }

  ngOnDestroy(): void {
    this.destroyed = true;
    this.stopCanvasLoop();
    this.pauseVideo();
    this.intersectionObserver?.disconnect();
    this.resizeObserver?.disconnect();
    if (typeof document !== 'undefined') {
      document.removeEventListener('visibilitychange', this.onVisibilityChange);
    }
  }
}
