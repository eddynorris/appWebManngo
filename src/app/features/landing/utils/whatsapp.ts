export const MENSAJE_GENERAL = 'Hola Manngo, quiero hacer un pedido de carbón.';
export const MENSAJE_MAYORISTA = 'Hola Manngo, tengo una tienda/negocio y quiero precios por mayor.';

export interface OrderMessageItem {
  nombre: string;
  peso: string;
  cantidad: number;
}

export interface OrderMessageInput {
  items: OrderMessageItem[];
  ciudad?: 'Abancay' | 'Andahuaylas' | null;
  entrega?: 'recojo' | 'delivery' | null;
}

/** Construye una URL wa.me limpia usando solo los dígitos del teléfono y mensaje opcional. */
export function buildWhatsappUrl(phone: string, message?: string): string {
  const digits = phone.replace(/\D/g, '');
  const base = `https://wa.me/${digits}`;
  if (message && message.length > 0) {
    return `${base}?text=${encodeURIComponent(message)}`;
  }
  return base;
}

/** Limita la cantidad a un entero entre 1 y 99 (NaN/Infinity/menores que 1 dan 1). */
export function clampCantidad(n: number): number {
  if (!Number.isFinite(n)) {
    return 1;
  }
  const floored = Math.floor(n);
  if (floored < 1) {
    return 1;
  }
  if (floored > 99) {
    return 99;
  }
  return floored;
}

/** Redacta el mensaje de pedido para WhatsApp con ítems, ciudad y tipo de entrega. */
export function buildOrderMessage(input: OrderMessageInput): string {
  const lines: string[] = ['Hola Manngo, quiero hacer un pedido:'];

  for (const item of input.items) {
    const qty = clampCantidad(item.cantidad);
    lines.push(`- ${qty} x ${item.nombre} ${item.peso}`);
  }

  if (input.ciudad) {
    lines.push(`Ciudad: ${input.ciudad}`);
  }

  if (input.entrega) {
    lines.push(
      input.entrega === 'recojo'
        ? 'Entrega: Recojo en almacén'
        : 'Entrega: Delivery'
    );
  }

  return lines.join('\n');
}

/** Redacta el mensaje de consulta para productos cuyo precio solo se da en tiendas. */
export function buildPriceInquiryMessage(nombre: string, peso: string): string {
  return `Hola Manngo, quiero consultar el precio de ${nombre} ${peso}.`;
}

/** Formatea un precio numérico en soles con dos decimales. */
export function formatPrecio(n: number): string {
  return `S/ ${n.toFixed(2)}`;
}
