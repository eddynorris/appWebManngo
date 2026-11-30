import { DOCUMENT } from '@angular/common';
import { Component, signal } from '@angular/core';
import { DeferBlockState, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { provideRouter } from '@angular/router';
import { LandingCatalogComponent } from './components/catalog/catalog.component';
import { LandingFooterComponent } from './components/footer/footer.component';
import { LandingHeroComponent } from './components/hero/hero.component';
import { LandingHowToOrderComponent } from './components/how-to-order/how-to-order.component';
import { LandingRotacionComponent } from './components/rotacion/rotacion.component';
import { HomePage } from './pages/home.page';
import {
  LandingMotionService,
  ScrollTriggerConfig,
  ScrollTriggerHandle,
} from './services/landing-motion.service';
import { OrderPrefsService } from './services/order-prefs.service';
import {
  buildOrderMessage,
  buildPriceInquiryMessage,
} from './utils/whatsapp';

interface MockMediaQueryList extends MediaQueryList {
  triggerChange(matches: boolean): void;
}

function createMediaQueryStub(initialMatches: boolean): MockMediaQueryList {
  let currentMatches = initialMatches;
  const listeners = new Set<(event: MediaQueryListEvent) => void>();

  return {
    get matches(): boolean {
      return currentMatches;
    },
    media: '(prefers-reduced-motion: reduce)',
    onchange: null,
    addEventListener: jasmine
      .createSpy('addEventListener')
      .and.callFake((type: string, cb: EventListenerOrEventListenerObject) => {
        if (type === 'change' && typeof cb === 'function') {
          listeners.add(cb as (event: MediaQueryListEvent) => void);
        }
      }),
    removeEventListener: jasmine
      .createSpy('removeEventListener')
      .and.callFake((type: string, cb: EventListenerOrEventListenerObject) => {
        if (type === 'change' && typeof cb === 'function') {
          listeners.delete(cb as (event: MediaQueryListEvent) => void);
        }
      }),
    addListener: jasmine.createSpy('addListener'),
    removeListener: jasmine.createSpy('removeListener'),
    dispatchEvent: jasmine.createSpy('dispatchEvent').and.returnValue(true),
    triggerChange(nextMatches: boolean): void {
      currentMatches = nextMatches;
      const event = {
        matches: nextMatches,
        media: '(prefers-reduced-motion: reduce)',
      } as MediaQueryListEvent;
      for (const listener of Array.from(listeners)) {
        listener(event);
      }
    },
  } as unknown as MockMediaQueryList;
}

class FakeIntersectionObserver implements IntersectionObserver {
  static instances: FakeIntersectionObserver[] = [];

  readonly root: Element | Document | null;
  readonly rootMargin: string;
  readonly thresholds: ReadonlyArray<number>;
  readonly observed: Element[] = [];
  disconnected = false;

  constructor(
    private readonly callback: IntersectionObserverCallback,
    readonly options?: IntersectionObserverInit
  ) {
    this.root = options?.root ?? null;
    this.rootMargin = options?.rootMargin ?? '0px';
    this.thresholds = Array.isArray(options?.threshold)
      ? options.threshold
      : [options?.threshold ?? 0];
    FakeIntersectionObserver.instances.push(this);
  }

  observe(target: Element): void {
    this.observed.push(target);
  }

  unobserve(target: Element): void {
    const idx = this.observed.indexOf(target);
    if (idx >= 0) {
      this.observed.splice(idx, 1);
    }
  }

  disconnect(): void {
    this.disconnected = true;
    this.observed.length = 0;
  }

  takeRecords(): IntersectionObserverEntry[] {
    return [];
  }

  trigger(entries: Array<Partial<IntersectionObserverEntry>>): void {
    if (this.disconnected) {
      return;
    }
    this.callback(entries as IntersectionObserverEntry[], this);
  }
}

class FakeResizeObserver implements ResizeObserver {
  static instances: FakeResizeObserver[] = [];

  readonly observed: Element[] = [];
  disconnected = false;

  constructor(private readonly callback: ResizeObserverCallback) {
    FakeResizeObserver.instances.push(this);
  }

  observe(target: Element): void {
    this.observed.push(target);
  }

  unobserve(target: Element): void {
    const idx = this.observed.indexOf(target);
    if (idx >= 0) {
      this.observed.splice(idx, 1);
    }
  }

  disconnect(): void {
    this.disconnected = true;
    this.observed.length = 0;
  }

  trigger(): void {
    if (this.disconnected) {
      return;
    }
    this.callback([], this);
  }
}

interface FakeCanvasContext {
  fillStyle: string | CanvasGradient | CanvasPattern;
  save: jasmine.Spy;
  restore: jasmine.Spy;
  scale: jasmine.Spy;
  clearRect: jasmine.Spy;
  fillRect: jasmine.Spy;
  createRadialGradient: jasmine.Spy;
  beginPath: jasmine.Spy;
  arc: jasmine.Spy;
  fill: jasmine.Spy;
  drawImage: jasmine.Spy;
}

function createFakeCanvasContext(): FakeCanvasContext {
  const gradient = {
    addColorStop: jasmine.createSpy('addColorStop'),
  };
  return {
    fillStyle: '',
    save: jasmine.createSpy('save'),
    restore: jasmine.createSpy('restore'),
    scale: jasmine.createSpy('scale'),
    clearRect: jasmine.createSpy('clearRect'),
    fillRect: jasmine.createSpy('fillRect'),
    createRadialGradient: jasmine
      .createSpy('createRadialGradient')
      .and.returnValue(gradient),
    beginPath: jasmine.createSpy('beginPath'),
    arc: jasmine.createSpy('arc'),
    fill: jasmine.createSpy('fill'),
    drawImage: jasmine.createSpy('drawImage'),
  };
}

interface FakeImageRecord {
  src: string;
  decoding: string;
  complete: boolean;
  naturalWidth: number;
  naturalHeight: number;
  width: number;
  height: number;
  onload: (() => void) | null;
  onerror: (() => void) | null;
  decode: () => Promise<void>;
}

interface FakeMotionServiceDouble {
  readonly _reducedMotion: ReturnType<typeof signal<boolean>>;
  readonly _motionReady: ReturnType<typeof signal<boolean>>;
  readonly reducedMotion: ReturnType<ReturnType<typeof signal<boolean>>['asReadonly']>;
  readonly motionReady: ReturnType<ReturnType<typeof signal<boolean>>['asReadonly']>;
  readonly init: jasmine.Spy<() => Promise<void>>;
  readonly destroy: jasmine.Spy<() => void>;
  readonly createScrollTrigger: jasmine.Spy<
    (config: ScrollTriggerConfig) => ScrollTriggerHandle | null
  >;
  readonly refresh: jasmine.Spy<() => void>;
  readonly scrollTo: jasmine.Spy<(target: string | HTMLElement) => void>;
  lastScrollTriggerConfig: ScrollTriggerConfig | null;
  readonly killSpy: jasmine.Spy<() => void>;
}

function createMotionServiceDouble(
  initialReduced = false,
  initialReady = false
): FakeMotionServiceDouble {
  const _reducedMotion = signal<boolean>(initialReduced);
  const _motionReady = signal<boolean>(initialReady);
  const killSpy = jasmine.createSpy<() => void>('scrollTrigger.kill');

  const double: FakeMotionServiceDouble = {
    _reducedMotion,
    _motionReady,
    reducedMotion: _reducedMotion.asReadonly(),
    motionReady: _motionReady.asReadonly(),
    init: jasmine.createSpy<() => Promise<void>>('init').and.returnValue(Promise.resolve()),
    destroy: jasmine.createSpy<() => void>('destroy'),
    createScrollTrigger: jasmine
      .createSpy<(config: ScrollTriggerConfig) => ScrollTriggerHandle | null>(
        'createScrollTrigger'
      )
      .and.callFake((config: ScrollTriggerConfig) => {
        if (_reducedMotion()) {
          return null;
        }
        double.lastScrollTriggerConfig = config;
        return { kill: killSpy };
      }),
    refresh: jasmine.createSpy<() => void>('refresh'),
    scrollTo: jasmine.createSpy<(target: string | HTMLElement) => void>('scrollTo'),
    lastScrollTriggerConfig: null,
    killSpy,
  };

  return double;
}

class PropertyRestorer {
  private readonly entries: Array<{
    target: object;
    key: PropertyKey;
    descriptor: PropertyDescriptor | undefined;
  }> = [];

  define(target: object, key: PropertyKey, descriptor: PropertyDescriptor): void {
    const existing = this.entries.some((e) => e.target === target && e.key === key);
    if (!existing) {
      this.entries.push({
        target,
        key,
        descriptor: Object.getOwnPropertyDescriptor(target, key),
      });
    }
    Object.defineProperty(target, key, {
      configurable: true,
      ...descriptor,
    });
  }

  restoreAll(): void {
    for (let i = this.entries.length - 1; i >= 0; i--) {
      const { target, key, descriptor } = this.entries[i];
      if (descriptor) {
        Object.defineProperty(target, key, descriptor);
      } else {
        delete (target as Record<PropertyKey, unknown>)[key];
      }
    }
    this.entries.length = 0;
  }
}

function decodeWhatsappText(href: string | null): string {
  expect(href).withContext('WhatsApp href should exist').toBeTruthy();
  const url = new URL(href ?? 'https://wa.me/0');
  return url.searchParams.get('text') ?? '';
}

function tickMacrotask(): Promise<void> {
  return new Promise<void>((resolve) => setTimeout(resolve, 0));
}

async function waitDialogClose(
  dialog: HTMLDialogElement,
  action: () => void
): Promise<void> {
  const closed = new Promise<void>((resolve) => {
    dialog.addEventListener('close', () => resolve(), { once: true });
  });
  action();
  await closed;
}

function stubVideoPlayback(video: HTMLVideoElement): {
  playSpy: jasmine.Spy;
  pauseSpy: jasmine.Spy;
} {
  let isPaused = true;
  Object.defineProperty(video, 'paused', {
    configurable: true,
    get: () => isPaused,
  });
  const playSpy = spyOn(video, 'play').and.callFake(() => {
    isPaused = false;
    return Promise.resolve();
  });
  const pauseSpy = spyOn(video, 'pause').and.callFake(() => {
    isPaused = true;
  });
  return { playSpy, pauseSpy };
}

type GsapTicker = typeof import('gsap').gsap.ticker;
type GsapTickerCallback = Parameters<GsapTicker['remove']>[0];

interface TrackedGsapTicker {
  readonly addedCallbacks: GsapTickerCallback[];
  readonly removedCallbacks: GsapTickerCallback[];
  readonly activeCallbacks: Set<GsapTickerCallback>;
  cleanup(): void;
}

/**
 * Rastrea altas y bajas en `gsap.ticker` ignorando la llamada interna a `remove()`
 * que hace `gsap.ticker.add()` antes de insertar cada callback en `_listeners`.
 */
function trackGsapTicker(ticker: GsapTicker): TrackedGsapTicker {
  const addedCallbacks: GsapTickerCallback[] = [];
  const removedCallbacks: GsapTickerCallback[] = [];
  const activeCallbacks = new Set<GsapTickerCallback>();
  const origAdd = ticker.add;
  const origRemove = ticker.remove;
  let inAddDepth = 0;

  spyOn(ticker, 'add').and.callFake(function (
    this: GsapTicker,
    callback: Parameters<GsapTicker['add']>[0],
    once?: boolean,
    prioritize?: boolean
  ): GsapTickerCallback {
    inAddDepth++;
    let registered: GsapTickerCallback;
    try {
      registered = origAdd.call(this, callback, once, prioritize);
    } finally {
      inAddDepth--;
    }
    addedCallbacks.push(registered);
    activeCallbacks.add(registered);
    return registered;
  });

  spyOn(ticker, 'remove').and.callFake(function (
    this: GsapTicker,
    callback: GsapTickerCallback
  ): void {
    if (inAddDepth === 0) {
      removedCallbacks.push(callback);
      activeCallbacks.delete(callback);
    }
    origRemove.call(this, callback);
  });

  return {
    addedCallbacks,
    removedCallbacks,
    activeCallbacks,
    cleanup(): void {
      for (const cb of Array.from(activeCallbacks)) {
        ticker.remove(cb);
      }
    },
  };
}

@Component({
  standalone: true,
  imports: [LandingCatalogComponent, LandingHowToOrderComponent],
  template: `
    <app-landing-catalog />
    <app-landing-how-to-order />
  `,
})
class CatalogAndHowToOrderHostComponent {}

describe('Landing quality review (cazador)', () => {
  let restorer: PropertyRestorer;

  beforeEach(() => {
    restorer = new PropertyRestorer();
    FakeIntersectionObserver.instances = [];
    FakeResizeObserver.instances = [];
  });

  afterEach(() => {
    restorer.restoreAll();
    FakeIntersectionObserver.instances = [];
    FakeResizeObserver.instances = [];
  });

  function installObservers(): void {
    restorer.define(window, 'IntersectionObserver', {
      writable: true,
      value: FakeIntersectionObserver,
    });
    restorer.define(window, 'ResizeObserver', {
      writable: true,
      value: FakeResizeObserver,
    });
  }

  function installViewport(width: number, height: number, dpr = 1): void {
    restorer.define(window, 'innerWidth', { writable: true, value: width });
    restorer.define(window, 'innerHeight', { writable: true, value: height });
    restorer.define(window, 'devicePixelRatio', { writable: true, value: dpr });
  }

  function installDocumentHidden(getter: () => boolean): void {
    restorer.define(document, 'hidden', { get: getter });
  }

  function installRafQueue(): {
    flush: () => void;
    rafSpy: jasmine.Spy;
    cancelSpy: jasmine.Spy;
  } {
    let nextId = 1;
    const pending = new Map<number, FrameRequestCallback>();

    const rafSpy = spyOn(window, 'requestAnimationFrame').and.callFake(
      (cb: FrameRequestCallback): number => {
        const id = nextId++;
        pending.set(id, cb);
        return id;
      }
    );

    const cancelSpy = spyOn(window, 'cancelAnimationFrame').and.callFake(
      (id: number): void => {
        pending.delete(id);
      }
    );

    const flush = (): void => {
      const batch = Array.from(pending.entries());
      pending.clear();
      for (const [, cb] of batch) {
        cb(performance.now());
      }
    };

    return { flush, rafSpy, cancelSpy };
  }

  function installFakeImage(
    factory: (src: string, record: FakeImageRecord) => Partial<FakeImageRecord> | void
  ): FakeImageRecord[] {
    const created: FakeImageRecord[] = [];

    class StubImage implements FakeImageRecord {
      private _src = '';
      decoding = '';
      complete = false;
      naturalWidth = 1280;
      naturalHeight = 720;
      width = 1280;
      height = 720;
      onload: (() => void) | null = null;
      onerror: (() => void) | null = null;
      decode: () => Promise<void> = () => Promise.resolve();

      get src(): string {
        return this._src;
      }

      set src(value: string) {
        this._src = value;
        const overrides = factory(value, this);
        if (overrides) {
          Object.assign(this, overrides);
        }
        created.push(this);
      }
    }

    restorer.define(window, 'Image', {
      writable: true,
      value: StubImage,
    });

    return created;
  }

  function stubCanvasContext(): FakeCanvasContext {
    const ctx = createFakeCanvasContext();
    spyOn(HTMLCanvasElement.prototype, 'getContext').and.callFake(
      (() => ctx) as unknown as typeof HTMLCanvasElement.prototype.getContext
    );
    return ctx;
  }

  function findButtonByText(root: ParentNode, text: string): HTMLButtonElement {
    const buttons = Array.from(root.querySelectorAll('button'));
    const match = buttons.find((btn) => btn.textContent?.trim() === text);
    if (!match) {
      throw new Error(`Button not found: "${text}"`);
    }
    return match;
  }

  // ---------------------------------------------------------------------------
  // 1. Pedidos por WhatsApp y Catálogo
  // ---------------------------------------------------------------------------

  it('should keep WhatsApp links in sync with quantity, preferences, filters, deselection, boundaries, and final CTA', async () => {
    installObservers();
    const motion = createMotionServiceDouble(false, false);

    TestBed.configureTestingModule({
      imports: [CatalogAndHowToOrderHostComponent],
      providers: [
        OrderPrefsService,
        { provide: LandingMotionService, useValue: motion },
      ],
    });

    const doc = TestBed.inject(DOCUMENT);
    restorer.define(doc, 'startViewTransition', {
      writable: true,
      value: (cb: () => void) => {
        cb();
        return {
          ready: Promise.resolve(),
          finished: Promise.resolve(),
          updateCallbackDone: Promise.resolve(),
        };
      },
    });

    const fixture = TestBed.createComponent(CatalogAndHowToOrderHostComponent);
    fixture.detectChanges();

    const deferBlocks = await fixture.getDeferBlocks();
    await deferBlocks[0].render(DeferBlockState.Complete);
    fixture.detectChanges();

    const root = fixture.nativeElement as HTMLElement;
    expect(root.querySelectorAll('[data-testid="product-card"]').length).toBe(6);

    const getSaco20Card = (): HTMLElement => {
      const cards = Array.from(
        root.querySelectorAll<HTMLElement>('[data-testid="product-card"]')
      );
      const found = cards.find(
        (card) =>
          card.textContent?.includes('Carbón Selecto') &&
          card.textContent?.includes('20 kg')
      );
      if (!found) {
        throw new Error('saco-20 card not found');
      }
      return found;
    };
    const finalCta = root.querySelector<HTMLAnchorElement>('#como-pedir a.l-btn--xl');
    expect(finalCta).not.toBeNull();

    // Estado inicial: cantidad 1, sin ciudad ni entrega
    const initialCard = getSaco20Card();
    const initialHref =
      initialCard
        .querySelector<HTMLAnchorElement>('[data-testid="order-link"]')
        ?.getAttribute('href') ?? null;
    expect(decodeWhatsappText(initialHref)).toBe(
      buildOrderMessage({
        items: [{ nombre: 'Carbón Selecto', peso: '20 kg', cantidad: 1 }],
      })
    );
    expect(decodeWhatsappText(finalCta?.getAttribute('href') ?? null)).toBe(
      buildOrderMessage({ items: [] })
    );

    // Incrementar cantidad a 3 y seleccionar ciudad + entrega
    const incBtn = initialCard.querySelector<HTMLButtonElement>(
      'button[aria-label="Aumentar cantidad de Carbón Selecto 20 kg"]'
    );
    expect(incBtn).not.toBeNull();
    incBtn?.click();
    incBtn?.click();
    findButtonByText(root, 'Abancay').click();
    findButtonByText(root, 'Delivery').click();
    fixture.detectChanges();

    expect(
      decodeWhatsappText(
        getSaco20Card()
          .querySelector<HTMLAnchorElement>('[data-testid="order-link"]')
          ?.getAttribute('href') ?? null
      )
    ).toBe(
      buildOrderMessage({
        items: [{ nombre: 'Carbón Selecto', peso: '20 kg', cantidad: 3 }],
        ciudad: 'Abancay',
        entrega: 'delivery',
      })
    );
    expect(decodeWhatsappText(finalCta?.getAttribute('href') ?? null)).toBe(
      buildOrderMessage({
        items: [],
        ciudad: 'Abancay',
        entrega: 'delivery',
      })
    );

    // Cambiar de filtro a "Bolsas y briquetas" y volver a "Sacos": cantidad y preferencias persisten
    findButtonByText(root, 'Bolsas y briquetas').click();
    fixture.detectChanges();
    expect(root.querySelectorAll('[data-testid="product-card"]').length).toBe(3);

    findButtonByText(root, 'Sacos').click();
    fixture.detectChanges();
    expect(root.querySelectorAll('[data-testid="product-card"]').length).toBe(3);
    expect(
      decodeWhatsappText(
        getSaco20Card()
          .querySelector<HTMLAnchorElement>('[data-testid="order-link"]')
          ?.getAttribute('href') ?? null
      )
    ).toBe(
      buildOrderMessage({
        items: [{ nombre: 'Carbón Selecto', peso: '20 kg', cantidad: 3 }],
        ciudad: 'Abancay',
        entrega: 'delivery',
      })
    );

    // Volver a pulsar la preferencia activa la desactiva (null)
    findButtonByText(root, 'Abancay').click();
    findButtonByText(root, 'Recojo en almacén').click();
    fixture.detectChanges();
    expect(
      decodeWhatsappText(
        getSaco20Card()
          .querySelector<HTMLAnchorElement>('[data-testid="order-link"]')
          ?.getAttribute('href') ?? null
      )
    ).toBe(
      buildOrderMessage({
        items: [{ nombre: 'Carbón Selecto', peso: '20 kg', cantidad: 3 }],
        ciudad: null,
        entrega: 'recojo',
      })
    );

    findButtonByText(root, 'Recojo en almacén').click();
    fixture.detectChanges();
    expect(decodeWhatsappText(finalCta?.getAttribute('href') ?? null)).toBe(
      buildOrderMessage({ items: [], ciudad: null, entrega: null })
    );

    // Cantidades límite: 1 (botón − deshabilitado) y 99 (botón + deshabilitado)
    const catalogCmp = fixture.debugElement.query(
      By.directive(LandingCatalogComponent)
    ).componentInstance as LandingCatalogComponent;
    catalogCmp.changeCantidad('saco-20', -50);
    fixture.detectChanges();
    const cardAtMin = getSaco20Card();
    const decAtMin = cardAtMin.querySelector<HTMLButtonElement>(
      'button[aria-label="Disminuir cantidad de Carbón Selecto 20 kg"]'
    );
    expect(decAtMin?.disabled).toBeTrue();
    expect(
      decodeWhatsappText(
        cardAtMin
          .querySelector<HTMLAnchorElement>('[data-testid="order-link"]')
          ?.getAttribute('href') ?? null
      )
    ).toContain('- 1 x Carbón Selecto 20 kg');

    catalogCmp.changeCantidad('saco-20', 200);
    fixture.detectChanges();
    const cardAtMax = getSaco20Card();
    const incAtMax = cardAtMax.querySelector<HTMLButtonElement>(
      'button[aria-label="Aumentar cantidad de Carbón Selecto 20 kg"]'
    );
    expect(incAtMax?.disabled).toBeTrue();
    expect(
      decodeWhatsappText(
        cardAtMax
          .querySelector<HTMLAnchorElement>('[data-testid="order-link"]')
          ?.getAttribute('href') ?? null
      )
    ).toContain('- 99 x Carbón Selecto 20 kg');

    fixture.destroy();
  });

  it('should never show or leak prices on unpriced products and should skip View Transitions under reduced motion', async () => {
    const motion = createMotionServiceDouble(true, false);

    TestBed.configureTestingModule({
      imports: [LandingCatalogComponent],
      providers: [
        OrderPrefsService,
        { provide: LandingMotionService, useValue: motion },
      ],
    });

    const doc = TestBed.inject(DOCUMENT);
    const startVtSpy = jasmine
      .createSpy('startViewTransition')
      .and.callFake((cb: () => void) => {
        cb();
        return {
          ready: Promise.resolve(),
          finished: Promise.resolve(),
          updateCallbackDone: Promise.resolve(),
        };
      });
    restorer.define(doc, 'startViewTransition', {
      writable: true,
      value: startVtSpy,
    });

    const fixture = TestBed.createComponent(LandingCatalogComponent);
    fixture.detectChanges();

    const deferBlocks = await fixture.getDeferBlocks();
    await deferBlocks[0].render(DeferBlockState.Complete);
    fixture.detectChanges();

    const root = fixture.nativeElement as HTMLElement;

    // Con movimiento reducido: cambiar filtro y preferencias NO invoca startViewTransition
    findButtonByText(root, 'Andahuaylas').click();
    findButtonByText(root, 'Delivery').click();
    findButtonByText(root, 'Bolsas y briquetas').click();
    fixture.detectChanges();
    expect(startVtSpy).not.toHaveBeenCalled();

    const cards = Array.from(
      root.querySelectorAll<HTMLElement>('[data-testid="product-card"]')
    );
    expect(cards.length).toBe(3);

    const expectedUnpriced: ReadonlyArray<readonly [string, string]> = [
      ['Fogo de Chao Premium', '5 kg'],
      ['Fogo de Chao Premium', '3 kg'],
      ['Briquetas Fogo de Chao', '4 kg'],
    ];

    cards.forEach((card, index) => {
      const [nombre, peso] = expectedUnpriced[index];
      const priceEl = card.querySelector<HTMLElement>('[data-testid="product-price"]');
      const linkEl = card.querySelector<HTMLAnchorElement>('[data-testid="order-link"]');

      expect(priceEl?.textContent?.trim()).toBe('Precio en tiendas');
      expect(card.querySelector('.l-qty')).toBeNull();
      expect(card.textContent).not.toContain('S/');
      expect(linkEl?.textContent?.trim()).toBe('Consultar precio');
      expect(linkEl?.getAttribute('target')).toBe('_blank');
      expect(linkEl?.getAttribute('rel')).toBe('noopener');

      const message = decodeWhatsappText(linkEl?.getAttribute('href') ?? null);
      expect(message).toBe(buildPriceInquiryMessage(nombre, peso));
      expect(message).not.toContain('S/');
      expect(message).not.toContain('Andahuaylas');
      expect(message).not.toContain('Delivery');
    });

    // Sin movimiento reducido: tanto filtro como preferencias invocan startViewTransition
    motion._reducedMotion.set(false);
    findButtonByText(root, 'Sacos').click();
    findButtonByText(root, 'Abancay').click();
    fixture.detectChanges();
    expect(startVtSpy).toHaveBeenCalledTimes(2);

    fixture.destroy();
  });

  // ---------------------------------------------------------------------------
  // 2. Movimiento (LandingMotionService)
  // ---------------------------------------------------------------------------

  it('should not leak Lenis instances or GSAP ticker callbacks on init() -> destroy() -> init() race', async () => {
    const mql = createMediaQueryStub(false);
    spyOn(window, 'matchMedia').and.returnValue(mql);

    const [{ gsap }, { default: LenisCtor }] = await Promise.all([
      import('gsap'),
      import('lenis'),
    ]);

    const createdLenis: Array<InstanceType<typeof LenisCtor>> = [];
    const destroyedLenis = new Set<InstanceType<typeof LenisCtor>>();
    const origOn = LenisCtor.prototype.on;
    spyOn(LenisCtor.prototype, 'on').and.callFake(function (
      this: InstanceType<typeof LenisCtor>,
      event: 'scroll' | 'virtual-scroll',
      cb: unknown
    ) {
      if (event === 'scroll') {
        createdLenis.push(this);
      }
      return (origOn as (ev: string, fn: unknown) => () => void).call(
        this,
        event,
        cb
      );
    } as typeof LenisCtor.prototype.on);

    const origDestroy = LenisCtor.prototype.destroy;
    spyOn(LenisCtor.prototype, 'destroy').and.callFake(function (
      this: InstanceType<typeof LenisCtor>
    ) {
      destroyedLenis.add(this);
      return origDestroy.call(this);
    });

    const ticker = trackGsapTicker(gsap.ticker);

    TestBed.configureTestingModule({});
    const service = TestBed.inject(LandingMotionService);

    try {
      // Simula salir de /landing y volver antes de que resuelvan los import() dinámicos
      const firstInit = service.init();
      service.destroy();
      const secondInit = service.init();

      await Promise.all([firstInit, secondInit]);
      expect(service.motionReady()).toBeTrue();
      expect(createdLenis.length).toBe(1);
      expect(ticker.addedCallbacks.length).toBe(1);
      expect(ticker.activeCallbacks.size).toBe(1);

      const serviceTickerCallbacks = [...ticker.addedCallbacks];

      service.destroy();

      expect(service.motionReady()).toBeFalse();
      expect(createdLenis.every((instance) => destroyedLenis.has(instance))).toBeTrue();
      expect(destroyedLenis.size).toBe(createdLenis.length);
      expect(
        serviceTickerCallbacks.every((cb) => !ticker.activeCallbacks.has(cb))
      ).toBeTrue();
      expect(
        serviceTickerCallbacks.every((cb) => ticker.removedCallbacks.includes(cb))
      ).toBeTrue();
    } finally {
      ticker.cleanup();
      for (const instance of createdLenis) {
        if (!destroyedLenis.has(instance)) {
          instance.destroy();
        }
      }
      service.destroy();
    }
  });

  it('should skip loading motion under reduced motion, clean up on live matchMedia change, and handle double destroy or destroy during single init', async () => {
    const [{ gsap }, { ScrollTrigger }, { default: LenisCtor }] = await Promise.all([
      import('gsap'),
      import('gsap/ScrollTrigger'),
      import('lenis'),
    ]);

    const ticker = trackGsapTicker(gsap.ticker);
    const lenisOnSpy = spyOn(LenisCtor.prototype, 'on').and.callThrough();
    const lenisDestroySpy = spyOn(LenisCtor.prototype, 'destroy').and.callThrough();

    // Caso 1: prefers-reduced-motion activo -> no carga Lenis ni registra ticker
    const reducedMql = createMediaQueryStub(true);
    const matchMediaSpy = spyOn(window, 'matchMedia').and.returnValue(reducedMql);

    TestBed.configureTestingModule({});
    const reducedService = TestBed.inject(LandingMotionService);
    await reducedService.init();

    expect(reducedService.reducedMotion()).toBeTrue();
    expect(reducedService.motionReady()).toBeFalse();
    expect(ticker.addedCallbacks.length).toBe(0);
    expect(lenisOnSpy).not.toHaveBeenCalled();

    const dummyEl = document.createElement('div');
    const scrollIntoViewSpy = spyOn(dummyEl, 'scrollIntoView');
    expect(reducedService.createScrollTrigger({ trigger: dummyEl })).toBeNull();
    reducedService.scrollTo(dummyEl);
    expect(scrollIntoViewSpy).toHaveBeenCalledWith({ behavior: 'auto' });

    // Caso 2: destroy() antes de terminar un único init() y doble destroy()
    TestBed.resetTestingModule();
    const normalMql = createMediaQueryStub(false);
    matchMediaSpy.and.returnValue(normalMql);

    TestBed.configureTestingModule({});
    const normalService = TestBed.inject(LandingMotionService);

    const pendingInit = normalService.init();
    normalService.destroy();
    await pendingInit;

    expect(normalService.motionReady()).toBeFalse();
    expect(ticker.addedCallbacks.length).toBe(0);
    expect(lenisOnSpy).not.toHaveBeenCalled();
    expect(() => normalService.destroy()).not.toThrow();

    // Caso 3: activación en vivo de prefers-reduced-motion destruye Lenis, ticker y ScrollTriggers
    TestBed.resetTestingModule();
    const liveMql = createMediaQueryStub(false);
    matchMediaSpy.and.returnValue(liveMql);

    TestBed.configureTestingModule({});
    const liveService = TestBed.inject(LandingMotionService);
    const triggerHost = document.createElement('div');
    document.body.appendChild(triggerHost);

    try {
      await liveService.init();
      expect(liveService.motionReady()).toBeTrue();
      expect(ticker.addedCallbacks.length).toBe(1);
      const serviceTickerCb = ticker.addedCallbacks[0];
      expect(ticker.activeCallbacks.has(serviceTickerCb)).toBeTrue();

      const handle = liveService.createScrollTrigger({ trigger: triggerHost });
      expect(handle).not.toBeNull();
      expect(ScrollTrigger.getAll().length).toBeGreaterThan(0);

      liveMql.triggerChange(true);
      expect(liveService.reducedMotion()).toBeTrue();
      expect(liveService.motionReady()).toBeFalse();
      expect(ScrollTrigger.getAll().length).toBe(0);
      expect(lenisDestroySpy).toHaveBeenCalledTimes(1);
      expect(ticker.activeCallbacks.has(serviceTickerCb)).toBeFalse();
      expect(
        ticker.removedCallbacks.filter((cb) => cb === serviceTickerCb).length
      ).toBe(1);
    } finally {
      liveService.destroy();
      ticker.cleanup();
      triggerHost.remove();
    }
  });

  // ---------------------------------------------------------------------------
  // 3. Ciclo de vida (Hero y HomePage)
  // ---------------------------------------------------------------------------

  it('should pause playing hero video in LandingHeroComponent.ngOnDestroy()', () => {
    installObservers();
    installViewport(1280, 720, 1);
    installDocumentHidden(() => false);
    restorer.define(navigator, 'connection', { value: { saveData: false } });
    stubCanvasContext();
    installRafQueue();

    const motion = createMotionServiceDouble(false, false);
    TestBed.configureTestingModule({
      imports: [LandingHeroComponent],
      providers: [{ provide: LandingMotionService, useValue: motion }],
    });

    const fixture = TestBed.createComponent(LandingHeroComponent);
    const video = fixture.nativeElement.querySelector('video') as HTMLVideoElement;
    const { playSpy, pauseSpy } = stubVideoPlayback(video);

    fixture.detectChanges();
    expect(playSpy).toHaveBeenCalledTimes(1);
    expect(video.paused).toBeFalse();

    fixture.destroy();

    expect(pauseSpy).toHaveBeenCalledTimes(1);
    expect(video.paused).toBeTrue();
  });

  it('should honor saveData, document.hidden, reducedMotion, and clean up all observers, RAF, listeners, and motion across HomePage destroy and remount', () => {
    installObservers();
    installViewport(1280, 720, 1);
    let isDocHidden = false;
    installDocumentHidden(() => isDocHidden);
    const fakeCtx = stubCanvasContext();
    const { rafSpy, cancelSpy } = installRafQueue();

    // Parte A: saveData = true impide reproducir el vídeo pero anima el canvas
    restorer.define(navigator, 'connection', { value: { saveData: true } });
    const heroMotion = createMotionServiceDouble(false, false);
    TestBed.configureTestingModule({
      imports: [LandingHeroComponent],
      providers: [{ provide: LandingMotionService, useValue: heroMotion }],
    });

    const heroFixture = TestBed.createComponent(LandingHeroComponent);
    const heroVideo = heroFixture.nativeElement.querySelector('video') as HTMLVideoElement;
    const { playSpy: saveDataPlaySpy } = stubVideoPlayback(heroVideo);
    heroFixture.detectChanges();

    expect(saveDataPlaySpy).not.toHaveBeenCalled();
    expect(rafSpy).toHaveBeenCalled();
    heroFixture.destroy();

    // Parte B: document.hidden pausa vídeo y RAF; al volver visible se reanudan
    TestBed.resetTestingModule();
    rafSpy.calls.reset();
    cancelSpy.calls.reset();
    restorer.define(navigator, 'connection', { value: { saveData: false } });

    const visMotion = createMotionServiceDouble(false, false);
    TestBed.configureTestingModule({
      imports: [LandingHeroComponent],
      providers: [{ provide: LandingMotionService, useValue: visMotion }],
    });

    const visFixture = TestBed.createComponent(LandingHeroComponent);
    const visVideo = visFixture.nativeElement.querySelector('video') as HTMLVideoElement;
    const { playSpy: visPlaySpy, pauseSpy: visPauseSpy } = stubVideoPlayback(visVideo);
    visFixture.detectChanges();
    expect(visPlaySpy).toHaveBeenCalledTimes(1);
    expect(rafSpy).toHaveBeenCalledTimes(1);

    isDocHidden = true;
    document.dispatchEvent(new Event('visibilitychange'));
    expect(visPauseSpy).toHaveBeenCalledTimes(1);
    expect(cancelSpy).toHaveBeenCalledTimes(1);

    isDocHidden = false;
    document.dispatchEvent(new Event('visibilitychange'));
    expect(visPlaySpy).toHaveBeenCalledTimes(2);
    expect(rafSpy).toHaveBeenCalledTimes(2);
    visFixture.destroy();

    // Parte C: reducedMotion dibuja un frame estático sin RAF ni reproducción de vídeo
    TestBed.resetTestingModule();
    rafSpy.calls.reset();
    fakeCtx.fillRect.calls.reset();
    const reducedHeroMotion = createMotionServiceDouble(true, false);
    TestBed.configureTestingModule({
      imports: [LandingHeroComponent],
      providers: [{ provide: LandingMotionService, useValue: reducedHeroMotion }],
    });

    const reducedFixture = TestBed.createComponent(LandingHeroComponent);
    const reducedVideo = reducedFixture.nativeElement.querySelector(
      'video'
    ) as HTMLVideoElement;
    const { playSpy: reducedPlaySpy } = stubVideoPlayback(reducedVideo);
    reducedFixture.detectChanges();
    expect(reducedPlaySpy).not.toHaveBeenCalled();
    expect(rafSpy).not.toHaveBeenCalled();
    expect(fakeCtx.fillRect).toHaveBeenCalled();
    reducedFixture.destroy();

    // Parte D: HomePage limpia observers, RAF, visibilitychange y motion, y vuelve a montar limpio
    TestBed.resetTestingModule();
    FakeIntersectionObserver.instances = [];
    FakeResizeObserver.instances = [];
    rafSpy.calls.reset();
    cancelSpy.calls.reset();

    const playProtoSpy = spyOn(HTMLMediaElement.prototype, 'play').and.returnValue(
      Promise.resolve()
    );
    const addDocListenerSpy = spyOn(document, 'addEventListener').and.callThrough();
    const removeDocListenerSpy = spyOn(
      document,
      'removeEventListener'
    ).and.callThrough();

    const pageMotion = createMotionServiceDouble(false, false);
    TestBed.configureTestingModule({
      imports: [HomePage],
      providers: [
        provideRouter([]),
        { provide: LandingMotionService, useValue: pageMotion },
      ],
    });

    const fixture1 = TestBed.createComponent(HomePage);
    fixture1.detectChanges();

    expect(pageMotion.init).toHaveBeenCalledTimes(1);
    expect(playProtoSpy).toHaveBeenCalled();
    const firstIOs = [...FakeIntersectionObserver.instances];
    const firstROs = [...FakeResizeObserver.instances];
    expect(firstIOs.length).toBeGreaterThanOrEqual(4);
    expect(firstROs.length).toBeGreaterThanOrEqual(1);

    const visAddCall = addDocListenerSpy.calls
      .all()
      .find((call) => call.args[0] === 'visibilitychange');
    expect(visAddCall).toBeDefined();

    fixture1.destroy();

    expect(firstIOs.every((io) => io.disconnected)).toBeTrue();
    expect(firstROs.every((ro) => ro.disconnected)).toBeTrue();
    expect(cancelSpy).toHaveBeenCalled();
    expect(removeDocListenerSpy).toHaveBeenCalledWith(
      'visibilitychange',
      visAddCall?.args[1] as EventListener
    );
    expect(pageMotion.destroy).toHaveBeenCalledTimes(1);

    // Simula navegar a /admin y volver a /landing
    FakeIntersectionObserver.instances = [];
    FakeResizeObserver.instances = [];

    const fixture2 = TestBed.createComponent(HomePage);
    fixture2.detectChanges();
    expect(pageMotion.init).toHaveBeenCalledTimes(2);
    expect((fixture2.nativeElement as HTMLElement).querySelectorAll('h1').length).toBe(1);

    const secondIOs = [...FakeIntersectionObserver.instances];
    const secondROs = [...FakeResizeObserver.instances];
    fixture2.destroy();

    expect(secondIOs.every((io) => io.disconnected)).toBeTrue();
    expect(secondROs.every((ro) => ro.disconnected)).toBeTrue();
    expect(pageMotion.destroy).toHaveBeenCalledTimes(2);
  });

  // ---------------------------------------------------------------------------
  // 4. Rotación 3D
  // ---------------------------------------------------------------------------

  it('should defer frame preloading in LandingRotacionComponent until IntersectionObserver reports intersection', async () => {
    installObservers();
    installViewport(1280, 720, 1);
    stubCanvasContext();
    installRafQueue();

    const createdImages = installFakeImage(() => ({
      complete: true,
      naturalWidth: 1280,
      naturalHeight: 720,
      decode: () => Promise.resolve(),
    }));
    const motion = createMotionServiceDouble(false, false);

    TestBed.configureTestingModule({
      imports: [LandingRotacionComponent],
      providers: [{ provide: LandingMotionService, useValue: motion }],
    });

    const fixture = TestBed.createComponent(LandingRotacionComponent);
    fixture.detectChanges();

    expect(FakeIntersectionObserver.instances.length).toBe(1);
    const preloadObserver = FakeIntersectionObserver.instances[0];
    expect(preloadObserver.rootMargin).toBe('100% 0px');
    expect(createdImages.length).toBe(0);

    // motion.init() termina mientras la sección aún NO ha intersectado el observer
    motion._motionReady.set(true);
    fixture.detectChanges();
    expect(FakeIntersectionObserver.instances.length).toBe(1);
    expect(createdImages.length).toBe(0);

    // Un reporte sin intersección tampoco debe disparar la carga
    preloadObserver.trigger([{ isIntersecting: false }]);
    expect(preloadObserver.disconnected).toBeFalse();
    expect(createdImages.length).toBe(0);

    // Al reportar intersección, se desconecta el observer y se cargan los frames
    preloadObserver.trigger([{ isIntersecting: true }]);
    expect(preloadObserver.disconnected).toBeTrue();
    expect(createdImages.length).toBeGreaterThan(0);
    expect(createdImages[0].src).toBe('assets/landing/rotacion/desktop/frame-001.webp');

    await tickMacrotask();
    expect(createdImages.length).toBe(96);

    fixture.destroy();
  });

  it('should not preload canvas frames when reduced motion is enabled live in LandingRotacionComponent', () => {
    installObservers();
    installViewport(1280, 720, 1);
    stubCanvasContext();
    installRafQueue();

    const createdImages = installFakeImage(() => ({ complete: false }));
    const motion = createMotionServiceDouble(false, false);

    TestBed.configureTestingModule({
      imports: [LandingRotacionComponent],
      providers: [{ provide: LandingMotionService, useValue: motion }],
    });

    const fixture = TestBed.createComponent(LandingRotacionComponent);
    fixture.detectChanges();

    const preloadObserver = FakeIntersectionObserver.instances[0];
    expect(preloadObserver).toBeDefined();

    // El usuario activa prefers-reduced-motion en vivo antes de que motion esté listo y antes de intersectar
    motion._reducedMotion.set(true);
    fixture.detectChanges();
    expect((fixture.nativeElement as HTMLElement).querySelector('canvas')).toBeNull();

    preloadObserver.trigger([{ isIntersecting: true }]);
    expect(preloadObserver.disconnected).toBeTrue();
    expect(createdImages.length).toBe(0);

    fixture.destroy();

    // También cuando el escenario interactivo ya estaba montado y se activa reduced-motion en vivo
    TestBed.resetTestingModule();
    FakeIntersectionObserver.instances = [];
    const interactiveMotion = createMotionServiceDouble(false, true);
    TestBed.configureTestingModule({
      imports: [LandingRotacionComponent],
      providers: [{ provide: LandingMotionService, useValue: interactiveMotion }],
    });

    const interactiveFixture = TestBed.createComponent(LandingRotacionComponent);
    interactiveFixture.detectChanges();
    const interactiveObserver = FakeIntersectionObserver.instances[0];
    expect(interactiveObserver).toBeDefined();
    interactiveMotion.killSpy.calls.reset();

    interactiveMotion._reducedMotion.set(true);
    interactiveFixture.detectChanges();

    expect((interactiveFixture.nativeElement as HTMLElement).querySelector('canvas')).toBeNull();
    expect(interactiveObserver.disconnected).toBeTrue();
    expect(interactiveMotion.killSpy).toHaveBeenCalledTimes(1);

    interactiveObserver.trigger([{ isIntersecting: true }]);
    expect(createdImages.length).toBe(0);

    interactiveFixture.destroy();
  });

  it('should redraw canvas with the closest available neighbor when target frame decode() rejects', async () => {
    installObservers();
    installViewport(1280, 720, 1);
    const fakeCtx = stubCanvasContext();
    const { flush: flushRaf } = installRafQueue();

    let releaseRemainingFrames: () => void = () => undefined;
    const remainingGate = new Promise<void>((resolve) => {
      releaseRemainingFrames = resolve;
    });

    const createdImages = installFakeImage((src) => {
      if (src.endsWith('frame-001.webp')) {
        return {
          complete: true,
          naturalWidth: 1280,
          naturalHeight: 720,
          decode: () => Promise.resolve(),
        };
      }
      if (src.endsWith('frame-049.webp')) {
        return {
          complete: true,
          naturalWidth: 1280,
          naturalHeight: 720,
          decode: () =>
            remainingGate.then(() => Promise.reject(new Error('decode failed'))),
        };
      }
      return {
        complete: true,
        naturalWidth: 1280,
        naturalHeight: 720,
        decode: () => remainingGate,
      };
    });

    const motion = createMotionServiceDouble(false, true);
    TestBed.configureTestingModule({
      imports: [LandingRotacionComponent],
      providers: [{ provide: LandingMotionService, useValue: motion }],
    });

    const fixture = TestBed.createComponent(LandingRotacionComponent);
    fixture.detectChanges();

    expect(FakeIntersectionObserver.instances.length).toBe(1);
    FakeIntersectionObserver.instances[0].trigger([{ isIntersecting: true }]);

    await tickMacrotask();
    flushRaf();

    expect(fakeCtx.drawImage).toHaveBeenCalled();
    const firstDrawn = fakeCtx.drawImage.calls.mostRecent().args[0] as FakeImageRecord;
    expect(firstDrawn.src).toContain('frame-001.webp');

    // Scroll a la mitad (progress=0.5 -> índice 48, frame-049.webp aún no cargado)
    motion.lastScrollTriggerConfig?.onUpdate?.({ progress: 0.5 });
    flushRaf();

    // Cargan todos los vecinos (incluidos índices 47 y 49) y falla decode() del índice 48
    releaseRemainingFrames();
    await tickMacrotask();
    flushRaf();

    expect(createdImages.length).toBe(96);
    const lastDrawn = fakeCtx.drawImage.calls.mostRecent().args[0] as FakeImageRecord;

    expect(lastDrawn.src).not.toContain('frame-001.webp');
    expect([
      'assets/landing/rotacion/desktop/frame-048.webp',
      'assets/landing/rotacion/desktop/frame-050.webp',
    ]).toContain(lastDrawn.src);

    fixture.destroy();
  });

  it('should draw rotation frames with upper-third contain on mobile and centered cover on desktop', async () => {
    installObservers();
    installViewport(375, 812, 1);
    const fakeCtx = stubCanvasContext();
    const { flush: flushRaf } = installRafQueue();

    let stageSize = { width: 375, height: 812 };
    const origRect = HTMLElement.prototype.getBoundingClientRect;
    spyOn(HTMLElement.prototype, 'getBoundingClientRect').and.callFake(function (
      this: HTMLElement
    ): DOMRect {
      if (this.classList.contains('l-rotacion__stage')) {
        return {
          width: stageSize.width,
          height: stageSize.height,
          top: 0,
          left: 0,
          right: stageSize.width,
          bottom: stageSize.height,
          x: 0,
          y: 0,
          toJSON: () => ({}),
        } as DOMRect;
      }
      return origRect.call(this);
    });

    installFakeImage((src) => ({
      complete: true,
      naturalWidth: src.includes('/mobile/') ? 480 : 1280,
      naturalHeight: src.includes('/mobile/') ? 640 : 720,
      decode: () => Promise.resolve(),
    }));

    // Móvil (< 768 px): contain con el saco en el tercio superior sobre fondo #0d0c0b
    const mobileMotion = createMotionServiceDouble(false, true);
    TestBed.configureTestingModule({
      imports: [LandingRotacionComponent],
      providers: [{ provide: LandingMotionService, useValue: mobileMotion }],
    });

    const mobileFixture = TestBed.createComponent(LandingRotacionComponent);
    mobileFixture.detectChanges();
    expect(FakeIntersectionObserver.instances.length).toBe(1);
    FakeIntersectionObserver.instances[0].trigger([{ isIntersecting: true }]);
    await tickMacrotask();
    flushRaf();

    expect(fakeCtx.drawImage).toHaveBeenCalled();
    expect(fakeCtx.fillStyle).toBe('#0d0c0b');
    expect(fakeCtx.fillRect).toHaveBeenCalledWith(0, 0, 375, 812);
    const [mobileImg, mobileDx, mobileDy, mobileDrawW, mobileDrawH] =
      fakeCtx.drawImage.calls.mostRecent().args as [
        FakeImageRecord,
        number,
        number,
        number,
        number,
      ];

    expect(mobileImg.src).toContain('/mobile/');
    expect(mobileDrawW).toBeCloseTo(375, 1);
    expect(mobileDrawH).toBeCloseTo(500, 1);
    expect(mobileDrawW).toBeLessThanOrEqual(375);
    expect(mobileDrawH).toBeLessThanOrEqual(812);
    expect(mobileDx).toBeCloseTo(0, 1);
    expect(mobileDy).toBeCloseTo(812 / 3 - 500 / 2, 1);

    mobileFixture.destroy();

    // Escritorio (>= 768 px): object-fit: cover centrado
    TestBed.resetTestingModule();
    FakeIntersectionObserver.instances = [];
    FakeResizeObserver.instances = [];
    fakeCtx.drawImage.calls.reset();
    fakeCtx.fillRect.calls.reset();

    stageSize = { width: 1600, height: 600 };
    installViewport(1600, 600, 1);

    const desktopMotion = createMotionServiceDouble(false, true);
    TestBed.configureTestingModule({
      imports: [LandingRotacionComponent],
      providers: [{ provide: LandingMotionService, useValue: desktopMotion }],
    });

    const desktopFixture = TestBed.createComponent(LandingRotacionComponent);
    desktopFixture.detectChanges();
    expect(FakeIntersectionObserver.instances.length).toBe(1);
    FakeIntersectionObserver.instances[0].trigger([{ isIntersecting: true }]);
    await tickMacrotask();
    flushRaf();

    expect(fakeCtx.drawImage).toHaveBeenCalled();
    const [desktopImg, desktopDx, desktopDy, desktopDrawW, desktopDrawH] =
      fakeCtx.drawImage.calls.mostRecent().args as [
        FakeImageRecord,
        number,
        number,
        number,
        number,
      ];

    expect(desktopImg.src).toContain('/desktop/');
    expect(desktopDrawW).toBeCloseTo(1600, 1);
    expect(desktopDrawH).toBeCloseTo(900, 1);
    expect(desktopDrawW).toBeGreaterThanOrEqual(1600);
    expect(desktopDrawH).toBeGreaterThanOrEqual(600);
    expect(desktopDx).toBeCloseTo(0, 1);
    expect(desktopDy).toBeCloseTo(-150, 1);

    desktopFixture.destroy();
  });

  it('should handle rotation boundary frames, desktop-to-mobile switch mid-scroll, zero-sized canvas, and static reduced-motion fallback', async () => {
    installObservers();
    installViewport(1024, 768, 3); // DPR 3 debe limitarse a 2
    const fakeCtx = stubCanvasContext();
    const { flush: flushRaf } = installRafQueue();

    const origRect = HTMLElement.prototype.getBoundingClientRect;
    spyOn(HTMLElement.prototype, 'getBoundingClientRect').and.callFake(function (
      this: HTMLElement
    ): DOMRect {
      if (this.classList.contains('l-rotacion__stage')) {
        return {
          width: 1000,
          height: 600,
          top: 0,
          left: 0,
          right: 1000,
          bottom: 600,
          x: 0,
          y: 0,
          toJSON: () => ({}),
        } as DOMRect;
      }
      return origRect.call(this);
    });

    const createdImages = installFakeImage((src) => ({
      complete: true,
      naturalWidth: src.includes('/mobile/') ? 480 : 1280,
      naturalHeight: src.includes('/mobile/') ? 640 : 720,
      decode: () => Promise.resolve(),
    }));

    const motion = createMotionServiceDouble(false, true);
    TestBed.configureTestingModule({
      imports: [LandingRotacionComponent],
      providers: [{ provide: LandingMotionService, useValue: motion }],
    });

    const fixture = TestBed.createComponent(LandingRotacionComponent);
    fixture.detectChanges();
    expect(FakeIntersectionObserver.instances.length).toBe(1);
    FakeIntersectionObserver.instances[0].trigger([{ isIntersecting: true }]);
    await tickMacrotask();
    flushRaf();

    const canvas = (fixture.nativeElement as HTMLElement).querySelector(
      'canvas'
    ) as HTMLCanvasElement;
    expect(canvas.width).toBe(2000);
    expect(canvas.height).toBe(1200);

    expect(motion.lastScrollTriggerConfig?.pin).toBeTrue();
    expect(motion.lastScrollTriggerConfig?.scrub).toBeTrue();
    expect(motion.lastScrollTriggerConfig?.start).toBe('top top');
    expect(motion.lastScrollTriggerConfig?.end).toBe('+=300%');

    // Bordes: 1 -> último frame (096) y callout 3; 0 -> primer frame (001) y callout 0
    motion.lastScrollTriggerConfig?.onUpdate?.({ progress: 1 });
    fixture.detectChanges();
    flushRaf();
    expect(fixture.componentInstance.activeCallout()).toBe(3);
    expect(
      (fakeCtx.drawImage.calls.mostRecent().args[0] as FakeImageRecord).src
    ).toBe('assets/landing/rotacion/desktop/frame-096.webp');

    motion.lastScrollTriggerConfig?.onUpdate?.({ progress: 0 });
    fixture.detectChanges();
    flushRaf();
    expect(fixture.componentInstance.activeCallout()).toBe(0);
    expect(
      (fakeCtx.drawImage.calls.mostRecent().args[0] as FakeImageRecord).src
    ).toBe('assets/landing/rotacion/desktop/frame-001.webp');

    // Cambio de escritorio a móvil a mitad del scroll
    motion.lastScrollTriggerConfig?.onUpdate?.({ progress: 0.5 });
    fixture.detectChanges();
    expect(fixture.componentInstance.activeCallout()).toBe(2);

    installViewport(480, 800, 1);
    for (const ro of FakeResizeObserver.instances) {
      ro.trigger();
    }
    fixture.detectChanges();
    await tickMacrotask();
    flushRaf();

    expect(fixture.componentInstance.baseDir()).toBe('assets/landing/rotacion/mobile');
    expect(fixture.componentInstance.activeCallout()).toBe(2);
    expect(
      createdImages.some((img) =>
        img.src.startsWith('assets/landing/rotacion/mobile/frame-')
      )
    ).toBeTrue();

    // Canvas con tamaño 0: no lanza ni llama drawImage
    canvas.width = 0;
    canvas.height = 0;
    fakeCtx.drawImage.calls.reset();
    motion.lastScrollTriggerConfig?.onUpdate?.({ progress: 0.25 });
    expect(() => flushRaf()).not.toThrow();
    expect(fakeCtx.drawImage).not.toHaveBeenCalled();

    fixture.destroy();

    // Modo reducido: sin pin/ScrollTrigger, con <img loading="lazy"> (frame-001) y 4 callouts
    TestBed.resetTestingModule();
    const reducedMotion = createMotionServiceDouble(true, false);
    TestBed.configureTestingModule({
      imports: [LandingRotacionComponent],
      providers: [{ provide: LandingMotionService, useValue: reducedMotion }],
    });

    const staticFixture = TestBed.createComponent(LandingRotacionComponent);
    staticFixture.detectChanges();
    const staticRoot = staticFixture.nativeElement as HTMLElement;

    expect(reducedMotion.createScrollTrigger).not.toHaveBeenCalled();
    expect(staticRoot.querySelector('canvas')).toBeNull();
    const fallbackImg = staticRoot.querySelector<HTMLImageElement>(
      'img.l-rotacion__fallback-img'
    );
    expect(fallbackImg?.getAttribute('loading')).toBe('lazy');
    expect(fallbackImg?.getAttribute('src')).toContain('frame-001.webp');
    expect(staticRoot.querySelectorAll('.l-callout-static').length).toBe(4);

    staticFixture.destroy();
  });

  // ---------------------------------------------------------------------------
  // 5. Diálogo legal
  // ---------------------------------------------------------------------------

  it('should keep a newly reopened legal dialog open when a stale async native close event arrives', async () => {
    TestBed.configureTestingModule({
      imports: [LandingFooterComponent],
    });

    const fixture = TestBed.createComponent(LandingFooterComponent);
    fixture.detectChanges();

    const root = fixture.nativeElement as HTMLElement;
    const privBtn = findButtonByText(root, 'Privacidad');
    const termsBtn = findButtonByText(root, 'Términos');
    const dialog = root.querySelector('dialog') as HTMLDialogElement;
    const closeBtn = root.querySelector<HTMLButtonElement>('.l-dialog__close');
    const titleEl = root.querySelector<HTMLElement>('#legal-dialog-title');
    expect(closeBtn).not.toBeNull();

    try {
      privBtn.click();
      fixture.detectChanges();
      expect(dialog.open).toBeTrue();
      expect(fixture.componentInstance.activeLegalDoc()).toBe('privacidad');

      const staleCloseFired = new Promise<void>((resolve) => {
        dialog.addEventListener('close', () => resolve(), { once: true });
      });

      // Cierra con ✕ (dialog.open pasa a false sincrónicamente y encola 'close')
      closeBtn?.click();
      expect(dialog.open).toBeFalse();

      // Reabre Términos antes de que llegue el evento nativo 'close' rezagado
      termsBtn.click();
      fixture.detectChanges();
      expect(dialog.open).toBeTrue();
      expect(fixture.componentInstance.activeLegalDoc()).toBe('terminos');

      // Al llegar el evento 'close' rezagado, onNativeClose() lo ignora porque el diálogo ya está abierto
      await staleCloseFired;
      fixture.detectChanges();

      expect(dialog.open).toBeTrue();
      expect(fixture.componentInstance.activeLegalDoc()).toBe('terminos');
      expect(titleEl?.textContent?.trim()).toBe('Términos y Condiciones');
    } finally {
      if (dialog.open) {
        dialog.close();
      }
      fixture.destroy();
    }
  });

  it('should reopen legal dialog cleanly, close via button, backdrop, and Esc path, and return focus to trigger', async () => {
    TestBed.configureTestingModule({
      imports: [LandingFooterComponent],
    });

    const fixture = TestBed.createComponent(LandingFooterComponent);
    fixture.detectChanges();

    const root = fixture.nativeElement as HTMLElement;
    const privBtn = findButtonByText(root, 'Privacidad');
    const termsBtn = findButtonByText(root, 'Términos');
    const dialog = root.querySelector('dialog') as HTMLDialogElement;
    const closeBtn = root.querySelector<HTMLButtonElement>('.l-dialog__close');
    const panel = root.querySelector<HTMLElement>('.l-dialog__panel');
    const titleEl = root.querySelector<HTMLElement>('#legal-dialog-title');

    try {
      // 1ª apertura: clic interno no cierra; clic en ✕ cierra y devuelve foco
      privBtn.focus();
      privBtn.click();
      fixture.detectChanges();
      expect(dialog.open).toBeTrue();
      expect(titleEl?.textContent?.trim()).toBe('Política de Privacidad');

      panel?.click();
      fixture.detectChanges();
      expect(dialog.open).toBeTrue();

      await waitDialogClose(dialog, () => closeBtn?.click());
      fixture.detectChanges();
      expect(dialog.open).toBeFalse();
      expect(fixture.componentInstance.activeLegalDoc()).toBeNull();
      expect(document.activeElement).toBe(privBtn);

      // 2ª apertura del mismo documento y cierre con clic en el backdrop
      privBtn.focus();
      privBtn.click();
      fixture.detectChanges();
      expect(dialog.open).toBeTrue();

      await waitDialogClose(dialog, () => {
        dialog.dispatchEvent(new MouseEvent('click', { bubbles: true }));
      });
      fixture.detectChanges();
      expect(dialog.open).toBeFalse();
      expect(fixture.componentInstance.activeLegalDoc()).toBeNull();
      expect(document.activeElement).toBe(privBtn);

      // Apertura de Términos y ruta Esc (cancel no prevenido + close nativo)
      termsBtn.focus();
      termsBtn.click();
      fixture.detectChanges();
      expect(dialog.open).toBeTrue();
      expect(titleEl?.textContent?.trim()).toBe('Términos y Condiciones');

      const cancelEvent = new Event('cancel', { cancelable: true });
      dialog.dispatchEvent(cancelEvent);
      expect(cancelEvent.defaultPrevented).toBeFalse();

      await waitDialogClose(dialog, () => dialog.close());
      fixture.detectChanges();
      expect(dialog.open).toBeFalse();
      expect(fixture.componentInstance.activeLegalDoc()).toBeNull();
      expect(document.activeElement).toBe(termsBtn);
    } finally {
      if (dialog.open) {
        dialog.close();
      }
      fixture.destroy();
    }
  });

  // ---------------------------------------------------------------------------
  // 6. Barra móvil e IntersectionObserver por lotes
  // ---------------------------------------------------------------------------

  it('should hide mobile bar while hero or final CTA is visible and show it otherwise', () => {
    installObservers();
    installViewport(375, 812, 1);
    installDocumentHidden(() => false);
    stubCanvasContext();
    installRafQueue();
    spyOn(HTMLMediaElement.prototype, 'play').and.returnValue(Promise.resolve());

    const motion = createMotionServiceDouble(true, false);
    TestBed.configureTestingModule({
      imports: [HomePage],
      providers: [
        provideRouter([]),
        { provide: LandingMotionService, useValue: motion },
      ],
    });

    const fixture = TestBed.createComponent(HomePage);
    fixture.detectChanges();

    const root = fixture.nativeElement as HTMLElement;
    const heroEl = root.querySelector<HTMLElement>('#hero');
    const finalCtaEl = root.querySelector<HTMLElement>('#como-pedir a.l-btn--xl');
    const mobileBar = root.querySelector<HTMLElement>('.l-mobile-bar');
    const mobileLink = root.querySelector<HTMLAnchorElement>('.l-mobile-bar__btn');

    expect(heroEl).not.toBeNull();
    expect(finalCtaEl).not.toBeNull();
    expect(mobileBar).not.toBeNull();

    const heroObservers = FakeIntersectionObserver.instances.filter(
      (io) => heroEl !== null && io.observed.includes(heroEl)
    );
    const ctaObservers = FakeIntersectionObserver.instances.filter(
      (io) => finalCtaEl !== null && io.observed.includes(finalCtaEl)
    );
    expect(heroObservers.length).toBeGreaterThan(0);
    expect(ctaObservers.length).toBe(1);

    // Hero visible inicialmente -> barra oculta
    expect(mobileBar?.classList.contains('is-hidden')).toBeTrue();
    expect(mobileBar?.getAttribute('aria-hidden')).toBe('true');
    expect(mobileLink?.getAttribute('tabindex')).toBe('-1');

    // Hero sale de pantalla -> barra visible
    heroObservers.forEach((io) => io.trigger([{ isIntersecting: false }]));
    fixture.detectChanges();
    expect(mobileBar?.classList.contains('is-hidden')).toBeFalse();
    expect(mobileBar?.getAttribute('aria-hidden')).toBe('false');
    expect(mobileLink?.getAttribute('tabindex')).toBeNull();

    // CTA final entra en pantalla -> barra oculta
    ctaObservers[0].trigger([{ isIntersecting: true }]);
    fixture.detectChanges();
    expect(mobileBar?.classList.contains('is-hidden')).toBeTrue();
    expect(mobileBar?.getAttribute('aria-hidden')).toBe('true');
    expect(mobileLink?.getAttribute('tabindex')).toBe('-1');

    // CTA final sale de pantalla -> barra visible
    ctaObservers[0].trigger([{ isIntersecting: false }]);
    fixture.detectChanges();
    expect(mobileBar?.classList.contains('is-hidden')).toBeFalse();

    // Hero vuelve a entrar -> barra oculta
    heroObservers.forEach((io) => io.trigger([{ isIntersecting: true }]));
    fixture.detectChanges();
    expect(mobileBar?.classList.contains('is-hidden')).toBeTrue();

    fixture.destroy();
  });

  it('should read the latest entry on batched IntersectionObserver callbacks in HomePage, LandingHowToOrderComponent, and LandingHeroComponent', () => {
    installObservers();
    installViewport(375, 812, 1);
    installDocumentHidden(() => false);
    restorer.define(navigator, 'connection', { value: { saveData: false } });
    stubCanvasContext();
    installRafQueue();

    const motion = createMotionServiceDouble(false, false);
    TestBed.configureTestingModule({
      imports: [HomePage],
      providers: [
        provideRouter([]),
        { provide: LandingMotionService, useValue: motion },
      ],
    });

    const fixture = TestBed.createComponent(HomePage);
    const root = fixture.nativeElement as HTMLElement;
    const heroVideo = root.querySelector('video') as HTMLVideoElement;
    expect(heroVideo).not.toBeNull();
    const { playSpy, pauseSpy } = stubVideoPlayback(heroVideo);

    fixture.detectChanges();
    expect(playSpy).toHaveBeenCalledTimes(1);
    expect(heroVideo.paused).toBeFalse();

    const heroEl = root.querySelector<HTMLElement>('#hero');
    const finalCtaEl = root.querySelector<HTMLElement>('#como-pedir a.l-btn--xl');
    const mobileBar = root.querySelector<HTMLElement>('.l-mobile-bar');
    const heroObservers = FakeIntersectionObserver.instances.filter(
      (io) => heroEl !== null && io.observed.includes(heroEl)
    );
    const ctaObservers = FakeIntersectionObserver.instances.filter(
      (io) => finalCtaEl !== null && io.observed.includes(finalCtaEl)
    );
    expect(heroObservers.length).toBe(2);
    expect(ctaObservers.length).toBe(1);

    // Lote cronológico: entró (true) y luego salió (false) en el mismo callback
    const batchedOut: Array<Partial<IntersectionObserverEntry>> = [
      { isIntersecting: true, time: 10 },
      { isIntersecting: false, time: 20 },
    ];
    heroObservers.forEach((io) => io.trigger(batchedOut));
    ctaObservers[0].trigger(batchedOut);
    fixture.detectChanges();

    expect(fixture.componentInstance.heroVisible()).toBeFalse();
    expect(fixture.componentInstance.finalCtaVisible()).toBeFalse();
    expect(mobileBar?.classList.contains('is-hidden')).toBeFalse();
    expect(pauseSpy).toHaveBeenCalledTimes(1);
    expect(heroVideo.paused).toBeTrue();

    // Lote inverso: salió (false) y luego entró (true) en el mismo callback
    const batchedIn: Array<Partial<IntersectionObserverEntry>> = [
      { isIntersecting: false, time: 30 },
      { isIntersecting: true, time: 40 },
    ];
    ctaObservers[0].trigger(batchedIn);
    fixture.detectChanges();

    expect(fixture.componentInstance.finalCtaVisible()).toBeTrue();
    expect(mobileBar?.classList.contains('is-hidden')).toBeTrue();

    heroObservers.forEach((io) => io.trigger(batchedIn));
    fixture.detectChanges();

    expect(fixture.componentInstance.heroVisible()).toBeTrue();
    expect(playSpy).toHaveBeenCalledTimes(2);
    expect(heroVideo.paused).toBeFalse();

    fixture.destroy();
  });
});
