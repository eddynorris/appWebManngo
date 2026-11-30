export type Categoria = 'sacos' | 'bolsas';
export type FiltroCatalogo = 'todos' | Categoria;
export type Ciudad = 'Abancay' | 'Andahuaylas';
export type TipoEntrega = 'recojo' | 'delivery';
export type LegalDocType = 'privacidad' | 'terminos';

export interface Producto {
  id: string;
  nombre: string;
  peso: string;
  formato: 'Saco' | 'Saquito' | 'Bolsa';
  categoria: Categoria;
  precio: number | null; // null = no se publica el precio (se vende en tiendas)
  imagen: string;
  descripcion: string;
}

export interface BeneficioRotacion {
  numero: string;
  titulo: string;
  texto: string;
}

export interface PasoPedido {
  numero: string;
  titulo: string;
  texto: string;
}

export interface FaqPedido {
  pregunta: string;
  respuesta: string;
  esMayorista?: boolean;
}

export interface TelefonoContacto {
  display: string;
  href: string;
}

export interface RedSocial {
  nombre: string;
  icon: 'facebook-f' | 'instagram' | 'youtube';
  url: string;
}

export interface LegalSection {
  titulo: string;
  parrafos: string[];
  lista?: string[];
  parrafoFinal?: string;
}

export interface LegalDocument {
  titulo: string;
  secciones: LegalSection[];
}

export const WHATSAPP = '51927577215';
export const ROTACION_FRAMES = 96;

export const ROTACION_PATHS = {
  desktop: 'assets/landing/rotacion/desktop',
  mobile: 'assets/landing/rotacion/mobile',
} as const;

export const HERO_MEDIA = {
  poster: 'assets/landing/hero/hero-poster.webp',
  webm: 'assets/landing/hero/hero.webm',
  mp4: 'assets/landing/hero/hero.mp4',
} as const;

export const LOGO_ASSET = 'assets/images/manngo-logo-3.svg';

export const PRODUCTOS: readonly Producto[] = [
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

export const TELEFONOS: readonly TelefonoContacto[] = [
  { display: '927 577 215', href: 'tel:+51927577215' },
  { display: '983 608 979', href: 'tel:+51983608979' },
];

export const REDES_SOCIALES: readonly RedSocial[] = [
  {
    nombre: 'Facebook',
    icon: 'facebook-f',
    url: 'https://www.facebook.com/manngodist',
  },
  {
    nombre: 'Instagram',
    icon: 'instagram',
    url: 'https://www.instagram.com/manngocarbon/',
  },
  {
    nombre: 'YouTube',
    icon: 'youtube',
    url: 'https://www.youtube.com/@manngoCharcoal',
  },
];

export const CIUDADES: readonly Ciudad[] = ['Abancay', 'Andahuaylas'];

export const ENTREGA_OPCIONES: readonly { id: TipoEntrega; label: string }[] = [
  { id: 'recojo', label: 'Recojo en almacén' },
  { id: 'delivery', label: 'Delivery' },
];

export const HEADER_CONTENT = {
  marcaAlt: 'Manngo J&K',
  enlaceProductos: 'Productos',
  enlaceComoPedir: 'Cómo pedir',
  enlaceIngresar: 'Ingresar',
  botonPedir: 'Pedir',
} as const;

export const HERO_CONTENT = {
  etiqueta: 'CARBÓN SELECTO · ABANCAY · ANDAHUAYLAS',
  titulo: 'Ya estás en el lugar correcto para pedir tu carbón.',
  ctaPrincipal: 'Pedir por WhatsApp',
  ctaSecundario: 'Ver productos',
} as const;

export const BENEFICIOS_ROTACION: readonly BeneficioRotacion[] = [
  {
    numero: '01',
    titulo: 'Selecto, no al montón.',
    texto:
      'Los sacos nos llegan con mucho menudo. Los zarandeamos y los oxigenamos para que recibas carbón en trozo.',
  },
  {
    numero: '02',
    titulo: 'Seco de verdad.',
    texto: 'No vendemos carbón húmedo. El peso que pagas es carbón, no agua.',
  },
  {
    numero: '03',
    titulo: 'Brasa pareja.',
    texto: 'Prende parejo y mantiene una buena brasa para cocinar tranquilo.',
  },
  {
    numero: '04',
    titulo: 'Madera dura.',
    // TODO(Eddy): confirmar texto del tipo de madera
    texto: 'Carbón de madera dura, seleccionado para la parrilla.',
  },
];

export const ROTACION_CONTENT = {
  etiqueta: 'POR QUÉ MANNGO',
  imagenAlt: 'Rotación 3D del carbón Manngo',
} as const;

export const CATALOGO_CONTENT = {
  titulo: 'El catálogo',
  eyebrow: 'SELECCIÓN',
  unidadConteo: 'productos',
  filtros: [
    { id: 'todos' as FiltroCatalogo, label: 'Todos' },
    { id: 'sacos' as FiltroCatalogo, label: 'Sacos' },
    { id: 'bolsas' as FiltroCatalogo, label: 'Bolsas y briquetas' },
  ],
  labelCiudad: 'Ciudad',
  labelEntrega: 'Entrega',
  etiquetaSinPrecio: 'Precio en tiendas',
  ctaConPrecio: 'Pedir por WhatsApp',
  ctaSinPrecio: 'Consultar precio',
  franjaMayoristaTexto: '¿Tienes una tienda o negocio? Precios por mayor',
  franjaMayoristaCta: 'Cotizar por mayor',
} as const;

export const COMO_PEDIR_CONTENT = {
  eyebrow: 'PEDIDOS DIRECTOS',
  titulo: 'Cómo pedir',
  ctaFinal: 'Hacer mi pedido',
  ctaMayoristaFaq: 'Escribir por WhatsApp mayorista',
  pasos: [
    {
      numero: '01',
      titulo: 'Elige.',
      texto: 'Escoge tu carbón y la cantidad en el catálogo.',
    },
    {
      numero: '02',
      titulo: 'Escríbenos.',
      texto:
        'Toca «Pedir por WhatsApp»: el mensaje sale listo con tu pedido, tu ciudad y el tipo de entrega.',
    },
    {
      numero: '03',
      titulo: 'Recoge o recibe.',
      texto: 'Recoge en nuestro almacén o coordinamos un delivery.',
    },
  ] as readonly PasoPedido[],
  faqs: [
    {
      pregunta: '¿Dónde atienden?',
      respuesta:
        'Atendemos en todo Abancay y Andahuaylas. Tenemos almacenes en Tamburco (Abancay) y en Andahuaylas; te enviamos la ubicación exacta por WhatsApp.',
    },
    {
      pregunta: '¿En qué horario?',
      respuesta:
        'Atendemos principalmente por las mañanas y por las tardes desde las 6:00 p. m. Escríbenos y te confirmamos.',
    },
    {
      pregunta: '¿Cómo funciona el delivery?',
      respuesta:
        'El delivery lo hace un motorizado independiente y se le paga directamente a él. Como referencia, un pedido pequeño (1 saco de 20 kg o 2 bolsas de 10 kg) cuesta alrededor de S/ 5 a S/ 6, y desde 10 sacos, entre S/ 2.50 y S/ 3 por saco. El precio final depende de la distancia y de si hay que subir pisos. Si prefieres, recoge tu pedido en el almacén sin costo.',
    },
    {
      pregunta: '¿Cómo pago?',
      respuesta: 'Efectivo, transferencia, Yape o Plin.',
    },
    {
      pregunta: '¿Tienes una tienda o negocio?',
      respuesta:
        'Vendemos por mayor a tiendas, pollerías y restaurantes. Escríbenos y te damos precio por volumen.',
      esMayorista: true,
    },
  ] as readonly FaqPedido[],
} as const;

export const FOOTER_CONTENT = {
  eslogan: 'Potencia que transforma, sabor que perdura.',
  etiquetaTelefonos: 'Teléfonos',
  etiquetaRedes: 'Redes',
  etiquetaCiudades: 'Cobertura',
  ciudadesTexto: 'Abancay · Andahuaylas',
  enlacePrivacidad: 'Privacidad',
  enlaceTerminos: 'Términos',
  razonSocial: 'Manngo J&K EIRL',
} as const;

export const MOBILE_BAR_CONTENT = {
  cta: 'Pedir por WhatsApp',
} as const;

export const LEGAL_CONTENT: Record<LegalDocType, LegalDocument> = {
  privacidad: {
    titulo: 'Política de Privacidad',
    secciones: [
      {
        titulo: '1. Información que Recopilamos',
        parrafos: [
          'En Manngo, recopilamos únicamente la información necesaria para brindarle nuestros servicios de calidad. Esto incluye datos de contacto como nombre, email y teléfono cuando se registra en nuestro sitio web o realiza una compra.',
        ],
      },
      {
        titulo: '2. Uso de la Información',
        parrafos: ['Utilizamos su información personal para:'],
        lista: [
          'Procesar y entregar sus pedidos',
          'Comunicarnos sobre el estado de sus compras',
          'Enviar información sobre nuevos productos y promociones (si ha optado por recibirlas)',
          'Mejorar nuestros servicios y experiencia del usuario',
        ],
      },
      {
        titulo: '3. Protección de Datos',
        parrafos: [
          'Nos comprometemos a proteger su información personal mediante medidas de seguridad técnicas y organizacionales apropiadas. No vendemos, intercambiamos ni transferimos su información personal a terceros sin su consentimiento, excepto cuando sea necesario para completar una transacción o cumplir con requisitos legales.',
        ],
      },
      {
        titulo: '4. Cookies',
        parrafos: [
          'Nuestro sitio web utiliza cookies para mejorar su experiencia de navegación y analizar el tráfico. Puede configurar su navegador para rechazar cookies, aunque esto puede afectar la funcionalidad del sitio.',
        ],
      },
      {
        titulo: '5. Sus Derechos',
        parrafos: ['Usted tiene derecho a:'],
        lista: [
          'Acceder a su información personal',
          'Corregir datos inexactos',
          'Solicitar la eliminación de sus datos',
          'Oponerse al procesamiento de sus datos',
          'Solicitar la portabilidad de sus datos',
        ],
      },
    ],
  },
  terminos: {
    titulo: 'Términos y Condiciones',
    secciones: [
      {
        titulo: '1. Aceptación de los Términos',
        parrafos: [
          'Al acceder y utilizar el sitio web de Manngo, usted acepta cumplir con estos términos y condiciones. Si no está de acuerdo con alguno de estos términos, no debe utilizar nuestro sitio web.',
        ],
      },
      {
        titulo: '2. Productos y Servicios',
        parrafos: [
          'Manngo se especializa en la producción y distribución de productos alimentarios de alta calidad. Nos reservamos el derecho de:',
        ],
        lista: [
          'Modificar la disponibilidad de productos sin previo aviso',
          'Cambiar precios y especificaciones de productos',
          'Discontinuar productos según nuestras políticas comerciales',
        ],
      },
      {
        titulo: '3. Pedidos y Pagos',
        parrafos: ['Al realizar un pedido, usted confirma que:'],
        lista: [
          'La información proporcionada es veraz y completa',
          'Tiene autorización para usar el método de pago seleccionado',
          'Acepta pagar el precio total incluyendo impuestos y gastos de envío',
        ],
        parrafoFinal:
          'Nos reservamos el derecho de cancelar pedidos por razones de disponibilidad, errores en precios o problemas con el método de pago.',
      },
      {
        titulo: '4. Entrega y Transporte',
        parrafos: [
          'Los tiempos de entrega son estimados y pueden variar según la ubicación y disponibilidad. Manngo no se hace responsable por retrasos causados por circunstancias fuera de nuestro control.',
        ],
      },
      {
        titulo: '5. Devoluciones y Reembolsos',
        parrafos: ['Debido a la naturaleza perecedera de nuestros productos:'],
        lista: [
          'Solo aceptamos devoluciones por productos defectuosos o dañados',
          'Las reclamaciones deben realizarse dentro de las 24 horas posteriores a la entrega',
          'Se requiere evidencia fotográfica para procesar reclamos',
        ],
      },
      {
        titulo: '6. Uso del Sitio Web',
        parrafos: ['Usted se compromete a:'],
        lista: [
          'Usar el sitio web únicamente para fines legales',
          'No interferir con el funcionamiento del sitio',
          'No realizar actividades que puedan dañar nuestra reputación',
          'Respetar los derechos de propiedad intelectual',
        ],
      },
      {
        titulo: '7. Limitación de Responsabilidad',
        parrafos: [
          'Manngo no será responsable por daños indirectos, incidentales o consecuenciales que puedan surgir del uso de nuestros productos o servicios, excepto en los casos expresamente previstos por la ley.',
        ],
      },
      {
        titulo: '8. Modificaciones',
        parrafos: [
          'Nos reservamos el derecho de modificar estos términos y condiciones en cualquier momento. Las modificaciones entrarán en vigor inmediatamente después de su publicación en el sitio web.',
        ],
      },
      {
        titulo: '9. Contacto',
        parrafos: [
          'Para cualquier consulta sobre estos términos y condiciones, puede contactarnos a través de nuestros canales oficiales de atención al cliente.',
        ],
      },
    ],
  },
};
