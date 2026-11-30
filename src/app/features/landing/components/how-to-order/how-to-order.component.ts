import {
  AfterViewInit,
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  OnDestroy,
  computed,
  inject,
  output,
  viewChild,
} from '@angular/core';
import { COMO_PEDIR_CONTENT, WHATSAPP } from '../../landing.content';
import { OrderPrefsService } from '../../services/order-prefs.service';
import {
  MENSAJE_MAYORISTA,
  buildOrderMessage,
  buildWhatsappUrl,
} from '../../utils/whatsapp';

@Component({
  selector: 'app-landing-how-to-order',
  standalone: true,
  templateUrl: './how-to-order.component.html',
  styleUrl: './how-to-order.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LandingHowToOrderComponent implements AfterViewInit, OnDestroy {
  private readonly orderPrefs = inject(OrderPrefsService);

  readonly ctaVisible = output<boolean>();
  readonly finalCta = viewChild.required<ElementRef<HTMLAnchorElement>>('finalCta');

  readonly content = COMO_PEDIR_CONTENT;
  readonly wholesaleHref = buildWhatsappUrl(WHATSAPP, MENSAJE_MAYORISTA);

  readonly finalWhatsappUrl = computed<string>(() =>
    buildWhatsappUrl(
      WHATSAPP,
      buildOrderMessage({
        items: [],
        ciudad: this.orderPrefs.ciudad(),
        entrega: this.orderPrefs.entrega(),
      })
    )
  );

  private observer: IntersectionObserver | null = null;

  ngAfterViewInit(): void {
    if (typeof IntersectionObserver === 'undefined') {
      return;
    }

    const ctaEl = this.finalCta().nativeElement;
    this.observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[entries.length - 1];
        this.ctaVisible.emit(Boolean(entry?.isIntersecting));
      },
      { threshold: 0.1 }
    );
    this.observer.observe(ctaEl);
  }

  ngOnDestroy(): void {
    this.observer?.disconnect();
    this.observer = null;
  }
}
