import { DOCUMENT, NgOptimizedImage } from '@angular/common';
import {
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  computed,
  inject,
  signal,
} from '@angular/core';
import {
  CATALOGO_CONTENT,
  CIUDADES,
  Ciudad,
  ENTREGA_OPCIONES,
  FiltroCatalogo,
  PRODUCTOS,
  Producto,
  TipoEntrega,
  WHATSAPP,
} from '../../landing.content';
import { LandingMotionService } from '../../services/landing-motion.service';
import { OrderPrefsService } from '../../services/order-prefs.service';
import {
  MENSAJE_MAYORISTA,
  buildOrderMessage,
  buildPriceInquiryMessage,
  buildWhatsappUrl,
  clampCantidad,
  formatPrecio,
} from '../../utils/whatsapp';

interface ViewTransitionLike {
  ready?: Promise<unknown>;
  finished?: Promise<unknown>;
  updateCallbackDone?: Promise<unknown>;
}

type DocumentWithViewTransition = Document & {
  startViewTransition?: (callback: () => void) => ViewTransitionLike;
};

@Component({
  selector: 'app-landing-catalog',
  standalone: true,
  imports: [NgOptimizedImage],
  templateUrl: './catalog.component.html',
  styleUrl: './catalog.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LandingCatalogComponent {
  private readonly document = inject(DOCUMENT);
  private readonly cdr = inject(ChangeDetectorRef);
  private readonly motion = inject(LandingMotionService);
  readonly orderPrefs = inject(OrderPrefsService);

  readonly content = CATALOGO_CONTENT;
  readonly ciudades = CIUDADES;
  readonly entregaOpciones = ENTREGA_OPCIONES;
  readonly totalProducts = PRODUCTOS.length;
  readonly wholesaleHref = buildWhatsappUrl(WHATSAPP, MENSAJE_MAYORISTA);

  readonly selectedFilter = signal<FiltroCatalogo>('todos');
  readonly cantidades = signal<Record<string, number>>({});

  // Última intención de cada control: si una ViewTransition se salta y su
  // callback se ejecuta después de otra pulsación, siempre gana la última.
  private pendingFilter: FiltroCatalogo | null = null;
  private pendingCiudad: Ciudad | null | undefined = undefined;
  private pendingEntrega: TipoEntrega | null | undefined = undefined;

  readonly filteredProducts = computed<readonly Producto[]>(() => {
    const filter = this.selectedFilter();
    if (filter === 'todos') {
      return PRODUCTOS;
    }
    return PRODUCTOS.filter((producto) => producto.categoria === filter);
  });

  readonly productCountLabel = computed<string>(() => {
    const visible = String(this.filteredProducts().length).padStart(2, '0');
    const total = String(this.totalProducts).padStart(2, '0');
    return `${visible} / ${total} ${this.content.unidadConteo}`;
  });

  setFilter(filter: FiltroCatalogo): void {
    const current = this.pendingFilter ?? this.selectedFilter();
    if (current === filter) {
      return;
    }
    this.pendingFilter = filter;
    this.withViewTransition(() => {
      const next = this.pendingFilter;
      if (next === null) {
        return;
      }
      this.pendingFilter = null;
      this.selectedFilter.set(next);
    });
  }

  selectCiudad(ciudad: Ciudad): void {
    const current =
      this.pendingCiudad !== undefined ? this.pendingCiudad : this.orderPrefs.ciudad();
    this.pendingCiudad = current === ciudad ? null : ciudad;
    this.withViewTransition(() => {
      const next = this.pendingCiudad;
      if (next === undefined) {
        return;
      }
      this.pendingCiudad = undefined;
      this.orderPrefs.setCiudad(next);
    });
  }

  selectEntrega(entrega: TipoEntrega): void {
    const current =
      this.pendingEntrega !== undefined ? this.pendingEntrega : this.orderPrefs.entrega();
    this.pendingEntrega = current === entrega ? null : entrega;
    this.withViewTransition(() => {
      const next = this.pendingEntrega;
      if (next === undefined) {
        return;
      }
      this.pendingEntrega = undefined;
      this.orderPrefs.setEntrega(next);
    });
  }

  getCantidad(productId: string): number {
    return clampCantidad(this.cantidades()[productId] ?? 1);
  }

  changeCantidad(productId: string, delta: number): void {
    this.cantidades.update((current) => {
      const prev = clampCantidad(current[productId] ?? 1);
      return {
        ...current,
        [productId]: clampCantidad(prev + delta),
      };
    });
  }

  getPriceText(precio: number | null): string {
    return precio !== null ? formatPrecio(precio) : this.content.etiquetaSinPrecio;
  }

  getOrderUrl(product: Producto): string {
    if (product.precio === null) {
      return buildWhatsappUrl(
        WHATSAPP,
        buildPriceInquiryMessage(product.nombre, product.peso)
      );
    }

    return buildWhatsappUrl(
      WHATSAPP,
      buildOrderMessage({
        items: [
          {
            nombre: product.nombre,
            peso: product.peso,
            cantidad: this.getCantidad(product.id),
          },
        ],
        ciudad: this.orderPrefs.ciudad(),
        entrega: this.orderPrefs.entrega(),
      })
    );
  }

  private withViewTransition(update: () => void): void {
    const doc = this.document as DocumentWithViewTransition;
    if (!this.motion.reducedMotion() && typeof doc.startViewTransition === 'function') {
      const transition = doc.startViewTransition(() => {
        update();
        this.cdr.detectChanges();
      });
      // Una transición nueva puede saltarse la anterior; sus promesas se
      // rechazan con AbortError y no deben llegar a la consola.
      this.ignoreTransitionRejection(transition.ready);
      this.ignoreTransitionRejection(transition.finished);
      this.ignoreTransitionRejection(transition.updateCallbackDone);
    } else {
      update();
    }
  }

  private ignoreTransitionRejection(promise: Promise<unknown> | undefined): void {
    if (!promise) {
      return;
    }
    void promise.catch(() => undefined);
  }
}
