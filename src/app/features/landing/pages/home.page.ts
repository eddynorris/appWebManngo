import {
  AfterViewInit,
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  OnDestroy,
  ViewEncapsulation,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { LandingCatalogComponent } from '../components/catalog/catalog.component';
import { LandingFooterComponent } from '../components/footer/footer.component';
import { LandingHeaderComponent } from '../components/header/header.component';
import { LandingHeroComponent } from '../components/hero/hero.component';
import { LandingHowToOrderComponent } from '../components/how-to-order/how-to-order.component';
import { LandingMobileBarComponent } from '../components/mobile-bar/mobile-bar.component';
import { LandingRotacionComponent } from '../components/rotacion/rotacion.component';
import { LandingMotionService } from '../services/landing-motion.service';

@Component({
  selector: 'app-landing-home',
  standalone: true,
  imports: [
    LandingHeaderComponent,
    LandingHeroComponent,
    LandingRotacionComponent,
    LandingCatalogComponent,
    LandingHowToOrderComponent,
    LandingFooterComponent,
    LandingMobileBarComponent,
  ],
  template: `
    <div class="landing">
      <app-landing-header />

      <main>
        <app-landing-hero #heroHost />
        <app-landing-rotacion />
        <app-landing-catalog />
        <app-landing-how-to-order (ctaVisible)="onFinalCtaVisible($event)" />
      </main>

      <app-landing-footer />
      <app-landing-mobile-bar [hidden]="heroVisible() || finalCtaVisible()" />
    </div>
  `,
  styleUrl: './home.page.scss',
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HomePage implements AfterViewInit, OnDestroy {
  private readonly motion = inject(LandingMotionService);

  readonly heroHost = viewChild<ElementRef<HTMLElement>, ElementRef<HTMLElement>>(
    'heroHost',
    { read: ElementRef }
  );

  readonly heroVisible = signal<boolean>(true);
  readonly finalCtaVisible = signal<boolean>(false);

  private heroObserver: IntersectionObserver | null = null;

  ngAfterViewInit(): void {
    void this.motion.init();

    if (typeof IntersectionObserver === 'undefined') {
      return;
    }

    const host = this.heroHost()?.nativeElement;
    if (!host) {
      return;
    }
    const heroSection = host.querySelector<HTMLElement>('.l-hero') ?? host;
    this.heroObserver = new IntersectionObserver(
      (entries) => {
        const entry = entries[entries.length - 1];
        this.heroVisible.set(Boolean(entry?.isIntersecting));
      },
      { threshold: 0.05 }
    );
    this.heroObserver.observe(heroSection);
  }

  onFinalCtaVisible(visible: boolean): void {
    this.finalCtaVisible.set(visible);
  }

  ngOnDestroy(): void {
    this.heroObserver?.disconnect();
    this.heroObserver = null;
    this.motion.destroy();
  }
}
