import {
  buildWhatsappUrl,
  clampCantidad,
  buildOrderMessage,
  buildPriceInquiryMessage,
  MENSAJE_GENERAL,
  MENSAJE_MAYORISTA,
  formatPrecio,
} from './whatsapp';

describe('whatsapp contract', () => {
  describe('constants', () => {
    it('should define MENSAJE_GENERAL with exact contract text', () => {
      expect(MENSAJE_GENERAL).toBe('Hola Manngo, quiero hacer un pedido de carbón.');
    });

    it('should define MENSAJE_MAYORISTA with exact contract text', () => {
      expect(MENSAJE_MAYORISTA).toBe(
        'Hola Manngo, tengo una tienda/negocio y quiero precios por mayor.'
      );
    });
  });

  describe('buildWhatsappUrl', () => {
    it('should build a wa.me URL with encoded message on the normal path', () => {
      const url = buildWhatsappUrl('51927577215', MENSAJE_GENERAL);
      expect(url).toBe(
        `https://wa.me/51927577215?text=${encodeURIComponent(MENSAJE_GENERAL)}`
      );
    });

    it('should strip spaces, plus signs, and hyphens from the phone number', () => {
      expect(buildWhatsappUrl('+51 927-577 215')).toBe('https://wa.me/51927577215');
      expect(buildWhatsappUrl('51-927-577-215')).toBe('https://wa.me/51927577215');
      expect(buildWhatsappUrl('+51 927 577 215', 'Hola')).toBe(
        'https://wa.me/51927577215?text=Hola'
      );
    });

    it('should omit ?text when message is undefined or empty', () => {
      const withoutArg = buildWhatsappUrl('51927577215');
      const withUndefined = buildWhatsappUrl('51927577215', undefined);
      const withEmpty = buildWhatsappUrl('51927577215', '');

      expect(withoutArg).toBe('https://wa.me/51927577215');
      expect(withoutArg).not.toContain('?text');

      expect(withUndefined).toBe('https://wa.me/51927577215');
      expect(withUndefined).not.toContain('?text');

      expect(withEmpty).toBe('https://wa.me/51927577215');
      expect(withEmpty).not.toContain('?text');
    });

    it('should encode accents, newlines, &, ?, and ñ so decodeURIComponent restores the original message', () => {
      const message = 'Hola Manngo:\n¿Tienen carbón & leña?\nEnvío mañana en Abancay?';
      const prefix = 'https://wa.me/51927577215?text=';
      const url = buildWhatsappUrl('51927577215', message);

      expect(url.startsWith(prefix)).toBeTrue();
      const encodedParam = url.slice(prefix.length);

      expect(encodedParam).not.toContain('\n');
      expect(encodedParam).not.toContain('&');
      expect(encodedParam).not.toContain('?');
      expect(encodedParam).not.toContain('ñ');
      expect(encodedParam).not.toContain('ó');
      expect(encodedParam).toBe(encodeURIComponent(message));
      expect(decodeURIComponent(encodedParam)).toBe(message);
    });
  });

  describe('clampCantidad', () => {
    it('should keep valid integers between 1 and 99', () => {
      expect(clampCantidad(1)).toBe(1);
      expect(clampCantidad(5)).toBe(5);
      expect(clampCantidad(99)).toBe(99);
    });

    it('should apply Math.floor to decimal values', () => {
      expect(clampCantidad(1.9)).toBe(1);
      expect(clampCantidad(4.7)).toBe(4);
      expect(clampCantidad(0.9)).toBe(1);
      expect(clampCantidad(99.9)).toBe(99);
    });

    it('should clamp values below 1, above 99, NaN, and Infinity', () => {
      expect(clampCantidad(0)).toBe(1);
      expect(clampCantidad(-3)).toBe(1);
      expect(clampCantidad(100)).toBe(99);
      expect(clampCantidad(NaN)).toBe(1);
      expect(clampCantidad(Infinity)).toBe(1);
      expect(clampCantidad(-Infinity)).toBe(1);
    });
  });

  describe('buildOrderMessage', () => {
    it('should format an exact line-by-line message for 1 item with ciudad and entrega recojo', () => {
      const message = buildOrderMessage({
        items: [{ nombre: 'Carbón Selecto', peso: '20 kg', cantidad: 2 }],
        ciudad: 'Abancay',
        entrega: 'recojo',
      });

      expect(message).toBe(
        [
          'Hola Manngo, quiero hacer un pedido:',
          '- 2 x Carbón Selecto 20 kg',
          'Ciudad: Abancay',
          'Entrega: Recojo en almacén',
        ].join('\n')
      );
    });

    it('should format an exact line-by-line message for 2 items with ciudad and entrega delivery', () => {
      const message = buildOrderMessage({
        items: [
          { nombre: 'Carbón Selecto', peso: '30 kg', cantidad: 3 },
          { nombre: 'Carbón Parrillero', peso: '10 kg', cantidad: 1 },
        ],
        ciudad: 'Andahuaylas',
        entrega: 'delivery',
      });

      expect(message).toBe(
        [
          'Hola Manngo, quiero hacer un pedido:',
          '- 3 x Carbón Selecto 30 kg',
          '- 1 x Carbón Parrillero 10 kg',
          'Ciudad: Andahuaylas',
          'Entrega: Delivery',
        ].join('\n')
      );
    });

    it('should omit ciudad and entrega lines when not provided', () => {
      const message = buildOrderMessage({
        items: [{ nombre: 'Carbón', peso: '5 kg', cantidad: 4 }],
      });

      expect(message).toBe(
        [
          'Hola Manngo, quiero hacer un pedido:',
          '- 4 x Carbón 5 kg',
        ].join('\n')
      );
    });

    it('should omit ciudad and entrega lines when explicitly null', () => {
      const message = buildOrderMessage({
        items: [{ nombre: 'Carbón Selecto', peso: '20 kg', cantidad: 1 }],
        ciudad: null,
        entrega: null,
      });

      expect(message).toBe(
        [
          'Hola Manngo, quiero hacer un pedido:',
          '- 1 x Carbón Selecto 20 kg',
        ].join('\n')
      );
    });

    it('should render recojo and delivery labels when only entrega is set', () => {
      const recojoMessage = buildOrderMessage({
        items: [{ nombre: 'Carbón Selecto', peso: '20 kg', cantidad: 1 }],
        entrega: 'recojo',
      });
      const deliveryMessage = buildOrderMessage({
        items: [{ nombre: 'Carbón Selecto', peso: '20 kg', cantidad: 1 }],
        entrega: 'delivery',
      });

      expect(recojoMessage).toBe(
        [
          'Hola Manngo, quiero hacer un pedido:',
          '- 1 x Carbón Selecto 20 kg',
          'Entrega: Recojo en almacén',
        ].join('\n')
      );
      expect(deliveryMessage).toBe(
        [
          'Hola Manngo, quiero hacer un pedido:',
          '- 1 x Carbón Selecto 20 kg',
          'Entrega: Delivery',
        ].join('\n')
      );
    });

    it('should handle empty items with and without ciudad and entrega', () => {
      expect(buildOrderMessage({ items: [] })).toBe(
        'Hola Manngo, quiero hacer un pedido:'
      );

      expect(
        buildOrderMessage({
          items: [],
          ciudad: 'Abancay',
          entrega: 'delivery',
        })
      ).toBe(
        [
          'Hola Manngo, quiero hacer un pedido:',
          'Ciudad: Abancay',
          'Entrega: Delivery',
        ].join('\n')
      );
    });

    it('should clamp out-of-range item quantities using clampCantidad', () => {
      const message = buildOrderMessage({
        items: [
          { nombre: 'Carbón Selecto', peso: '30 kg', cantidad: 0 },
          { nombre: 'Carbón Selecto', peso: '20 kg', cantidad: -3 },
          { nombre: 'Carbón Parrillero', peso: '10 kg', cantidad: 1.9 },
          { nombre: 'Carbón', peso: '5 kg', cantidad: 100 },
          { nombre: 'Carbón Selecto', peso: '30 kg', cantidad: NaN },
          { nombre: 'Carbón Selecto', peso: '20 kg', cantidad: Infinity },
        ],
      });

      expect(message).toBe(
        [
          'Hola Manngo, quiero hacer un pedido:',
          '- 1 x Carbón Selecto 30 kg',
          '- 1 x Carbón Selecto 20 kg',
          '- 1 x Carbón Parrillero 10 kg',
          '- 99 x Carbón 5 kg',
          '- 1 x Carbón Selecto 30 kg',
          '- 1 x Carbón Selecto 20 kg',
        ].join('\n')
      );
    });
  });

  describe('buildPriceInquiryMessage', () => {
    it('should build the exact price inquiry message', () => {
      expect(buildPriceInquiryMessage('Fogo de Chao Premium', '5 kg')).toBe(
        'Hola Manngo, quiero consultar el precio de Fogo de Chao Premium 5 kg.'
      );
      expect(buildPriceInquiryMessage('Briquetas Fogo de Chao', '4 kg')).toBe(
        'Hola Manngo, quiero consultar el precio de Briquetas Fogo de Chao 4 kg.'
      );
    });
  });

  describe('formatPrecio', () => {
    it('should format prices with S/ prefix and two decimals', () => {
      expect(formatPrecio(105)).toBe('S/ 105.00');
      expect(formatPrecio(76)).toBe('S/ 76.00');
      expect(formatPrecio(2.5)).toBe('S/ 2.50');
      expect(formatPrecio(0)).toBe('S/ 0.00');
    });
  });
});
