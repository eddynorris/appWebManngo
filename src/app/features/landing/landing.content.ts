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
  etiqueta: 'CARBÓN SELECTO · DIRECTO A TU PARRILLA',
  titulo: 'Carbón vegetal en Abancay y Andahuaylas.',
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
    texto: 'Carbón de quebracho y algarrobo, maderas duras seleccionadas para la parrilla.',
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
        'Atendemos en todo Abancay y Andahuaylas. Nuestros almacenes están en el Pasaje Manuel Odría s/n, Tamburco (Abancay), y en la Avenida Perú s/n (Andahuaylas). Si lo necesitas, te enviamos la ubicación por WhatsApp.',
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
        titulo: '1. Quiénes somos',
        parrafos: [
          'Manngo J&K EIRL vende carbón vegetal y briquetas en Abancay y Andahuaylas (Apurímac, Perú). Esta política explica qué datos tuyos tratamos cuando visitas este sitio o nos haces un pedido.',
        ],
      },
      {
        titulo: '2. Datos que tratamos',
        parrafos: [
          'Este sitio no tiene registro de clientes ni formularios de pago. Tus datos nos llegan cuando nos escribes o nos llamas para hacer un pedido:',
        ],
        lista: [
          'Tu nombre y tu número de teléfono o WhatsApp',
          'La dirección de entrega, si pides delivery',
          'El detalle de tu pedido y la forma de pago',
          'Tu DNI o RUC, solo si pides un comprobante a tu nombre',
        ],
      },
      {
        titulo: '3. Para qué los usamos',
        parrafos: ['Usamos tus datos únicamente para:'],
        lista: [
          'Preparar y entregar tu pedido',
          'Coordinar el recojo en almacén o el delivery',
          'Emitir tu comprobante de pago',
          'Responder tus consultas y reclamos',
        ],
        parrafoFinal:
          'No vendemos tus datos ni te enviamos publicidad sin tu permiso. Solo los compartimos con el motorizado que hace la entrega y con las autoridades cuando la ley lo exige.',
      },
      {
        titulo: '4. Cookies y navegación',
        parrafos: [
          'Este sitio no usa cookies de publicidad ni de seguimiento. La ciudad y el tipo de entrega que eliges en el catálogo solo sirven para armar tu mensaje de pedido y no se guardan.',
        ],
      },
      {
        titulo: '5. WhatsApp y redes sociales',
        parrafos: [
          'Los pedidos se hacen por WhatsApp, y nuestras redes están en Facebook, Instagram y YouTube. Lo que compartes en esas plataformas también se rige por las políticas de cada una.',
        ],
      },
      {
        titulo: '6. Tus derechos',
        parrafos: [
          'Puedes pedirnos acceder a tus datos, corregirlos, eliminarlos u oponerte a su uso, conforme a la Ley N.° 29733, Ley de Protección de Datos Personales. Escríbenos por WhatsApp al 927 577 215 y te respondemos.',
        ],
      },
    ],
  },
  terminos: {
    titulo: 'Términos y Condiciones',
    secciones: [
      {
        titulo: '1. Sobre este sitio',
        parrafos: [
          'Este sitio muestra el catálogo de Manngo J&K EIRL y te ayuda a hacer tu pedido por WhatsApp. Al usarlo aceptas estos términos.',
        ],
      },
      {
        titulo: '2. Productos y precios',
        parrafos: [
          'Vendemos carbón vegetal y briquetas en las presentaciones del catálogo. Ten en cuenta que:',
        ],
        lista: [
          'Los precios publicados están en soles y pueden cambiar sin previo aviso',
          'El precio válido es el que te confirmamos por WhatsApp al tomar tu pedido',
          'Algunos productos no muestran precio porque se venden en tiendas: consúltanos',
          'La disponibilidad depende del stock de cada almacén',
        ],
      },
      {
        titulo: '3. Pedidos y pagos',
        parrafos: [
          'Tu pedido queda confirmado cuando te respondemos por WhatsApp con el total y la forma de entrega. Aceptamos efectivo, transferencia, Yape o Plin.',
          'Las ventas por mayor a tiendas, pollerías y restaurantes se cotizan aparte.',
        ],
      },
      {
        titulo: '4. Recojo y delivery',
        parrafos: [
          'Puedes recoger tu pedido sin costo en nuestros almacenes de Tamburco (Abancay) y Andahuaylas.',
          'El delivery lo hace un motorizado independiente y se le paga directamente a él. Su costo depende de la distancia y no está incluido en el precio del producto. Los horarios de entrega se coordinan por WhatsApp y son aproximados.',
        ],
      },
      {
        titulo: '5. Cambios y reclamos',
        parrafos: [
          'Revisa tu pedido al recibirlo. Aceptamos cambios o devoluciones cuando el producto llega dañado, húmedo o no corresponde a lo que pediste:',
        ],
        lista: [
          'Avísanos por WhatsApp dentro de las 24 horas de haberlo recibido',
          'Envíanos una foto del producto y del empaque',
        ],
        parrafoFinal:
          'Esto no limita los derechos que te reconoce el Código de Protección y Defensa del Consumidor.',
      },
      {
        titulo: '6. Uso seguro del carbón',
        parrafos: [
          'El carbón es un producto inflamable. Úsalo solo en parrillas y cocinas hechas para carbón, en lugares ventilados y nunca en ambientes cerrados, porque al arder produce monóxido de carbono. Guárdalo en un lugar seco y lejos del fuego.',
          'Manngo J&K no responde por los daños causados por un uso distinto al indicado.',
        ],
      },
      {
        titulo: '7. Contenido del sitio',
        parrafos: [
          'Los textos, fotos y videos de este sitio pertenecen a Manngo J&K EIRL; las marcas de terceros pertenecen a sus titulares. El acceso «Ingresar» es solo para personal autorizado.',
        ],
      },
      {
        titulo: '8. Cambios en estos términos',
        parrafos: [
          'Podemos actualizar estos términos. La versión vigente es la que está publicada en este sitio.',
        ],
      },
      {
        titulo: '9. Contacto',
        parrafos: [
          'Para cualquier consulta escríbenos por WhatsApp al 927 577 215 o llámanos al 983 608 979.',
        ],
      },
    ],
  },
};
