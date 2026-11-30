import * as content from './landing.content';
import type { Producto } from './landing.content';

function isProductoRecord(value: unknown): value is Record<string, unknown> {
  return (
    typeof value === 'object' &&
    value !== null &&
    'id' in value &&
    'precio' in value
  );
}

function findProductos(mod: object): readonly Producto[] {
  const exportedValues: unknown[] = Object.values(mod);
  const candidates = exportedValues.filter(
    (value): value is readonly Producto[] =>
      Array.isArray(value) &&
      value.length > 0 &&
      value.some(isProductoRecord)
  );
  if (candidates.length === 0) {
    return [];
  }
  return candidates.reduce((best, current) =>
    current.length > best.length ? current : best
  );
}

describe('landing.content contract', () => {
  let productos: readonly Producto[];

  beforeEach(() => {
    productos = findProductos(content);
  });

  it('should export exactly 6 products in the contract order', () => {
    expect(productos.length).toBe(6);
    expect(productos.map(p => p.id)).toEqual([
      'saco-20',
      'bolsa-10',
      'saco-5',
      'fogo-5',
      'fogo-3',
      'fogo-briqueta-4',
    ]);
  });

  it('should not include saco-30 or any 30 kg product', () => {
    expect(productos.length).toBe(6);
    expect(productos.some(p => p.id === 'saco-30'))
      .withContext('removed product id saco-30')
      .toBeFalse();
    expect(productos.some(p => p.peso === '30 kg'))
      .withContext('removed weight 30 kg')
      .toBeFalse();
  });

  it('should publish exact visible prices for saco-20, bolsa-10, and saco-5', () => {
    const expectedVisiblePrices: ReadonlyArray<readonly [string, number]> = [
      ['saco-20', 76],
      ['bolsa-10', 40],
      ['saco-5', 22],
    ];

    for (const [id, expectedPrice] of expectedVisiblePrices) {
      const producto = productos.find(p => p.id === id);
      expect(producto).withContext(`missing product ${id}`).toBeDefined();
      expect(producto?.precio).withContext(`price for ${id}`).toBe(expectedPrice);
    }
  });

  it('should keep precio === null for fogo-5, fogo-3, and fogo-briqueta-4', () => {
    for (const id of ['fogo-5', 'fogo-3', 'fogo-briqueta-4']) {
      const producto = productos.find(p => p.id === id);
      expect(producto).withContext(`missing product ${id}`).toBeDefined();
      expect(producto?.precio).withContext(`price for ${id}`).toBeNull();
    }
  });

  it('should not expose forbidden prices 27, 17, or 20 on any product', () => {
    const forbiddenPrices = [27, 17, 20];
    expect(productos.length).toBe(6);

    for (const producto of productos) {
      if (producto.precio !== null) {
        expect(forbiddenPrices)
          .withContext(`forbidden price on ${producto.id}`)
          .not.toContain(producto.precio);
      }
    }
  });

  it('should use relative assets/ paths for every product image', () => {
    expect(productos.length).toBe(6);

    for (const producto of productos) {
      expect(producto.imagen.startsWith('assets/'))
        .withContext(`imagen for ${producto.id}: ${producto.imagen}`)
        .toBeTrue();
    }
  });

  it('should match contract metadata (nombre, peso, formato, categoria, precio, imagen, descripcion) for all products', () => {
    const expectedMetadata: ReadonlyArray<Producto> = [
      {
        id: 'saco-20',
        nombre: 'Carbón Selecto',
        peso: '20 kg',
        formato: 'Saco',
        categoria: 'sacos',
        precio: 76,
        imagen: 'assets/images/Carbon20.webp',
        descripcion: 'Para pollerías, anticucherías, restaurantes y eventos.',
      },
      {
        id: 'bolsa-10',
        nombre: 'Carbón Parrillero',
        peso: '10 kg',
        formato: 'Bolsa',
        categoria: 'sacos',
        precio: 40,
        imagen: 'assets/images/Carbon10.webp',
        descripcion: 'Para la parrilla del fin de semana y las reuniones familiares.',
      },
      {
        id: 'saco-5',
        nombre: 'Carbón',
        peso: '5 kg',
        formato: 'Saquito',
        categoria: 'sacos',
        precio: 22,
        imagen: 'assets/images/Carbon5.webp',
        descripcion: 'Práctico para la parrilla de casa.',
      },
      {
        id: 'fogo-5',
        nombre: 'Fogo de Chao Premium',
        peso: '5 kg',
        formato: 'Bolsa',
        categoria: 'bolsas',
        precio: null,
        imagen: 'assets/landing/productos/fogo-5kg.webp',
        descripcion: 'Bolsa lista para llevar, con asa.',
      },
      {
        id: 'fogo-3',
        nombre: 'Fogo de Chao Premium',
        peso: '3 kg',
        formato: 'Bolsa',
        categoria: 'bolsas',
        precio: null,
        imagen: 'assets/landing/productos/fogo-3kg.webp',
        descripcion: 'La medida justa para una parrilla en casa.',
      },
      {
        id: 'fogo-briqueta-4',
        nombre: 'Briquetas Fogo de Chao',
        peso: '4 kg',
        formato: 'Bolsa',
        categoria: 'bolsas',
        precio: null,
        imagen: 'assets/landing/productos/fogo-briqueta-4kg.webp',
        descripcion: 'Las de mayor duración de nuestro catálogo.',
      },
    ];

    expect(productos.length).toBe(expectedMetadata.length);

    for (let i = 0; i < expectedMetadata.length; i++) {
      const actual = productos[i];
      const expected = expectedMetadata[i];

      expect(actual).withContext(`missing product at index ${i} (${expected.id})`).toBeDefined();
      if (!actual) {
        continue;
      }

      expect(actual.id).toBe(expected.id);
      expect(actual.nombre).withContext(expected.id).toBe(expected.nombre);
      expect(actual.peso).withContext(expected.id).toBe(expected.peso);
      expect(actual.formato).withContext(expected.id).toBe(expected.formato);
      expect(actual.categoria).withContext(expected.id).toBe(expected.categoria);
      expect(actual.precio).withContext(expected.id).toBe(expected.precio);
      expect(actual.imagen).withContext(expected.id).toBe(expected.imagen);
      expect(actual.descripcion)
        .withContext(`descripcion for ${expected.id}`)
        .toBe(expected.descripcion);
    }
  });
});
