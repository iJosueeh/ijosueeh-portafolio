export interface SkillBadge {
  name: string;
  side: 'left' | 'right';
  parallax: number;
  positionClass: string;
}

export interface WordmarkLetterTheme {
  char: string;
  label: string;
  accent: string;
  rimLeft: string;
  rimRight: string;
}

export interface EngineeringPrinciple {
  index: string;
  title: string;
  statement: string;
  proof: string;
  accent: 'cobalt' | 'silver' | 'plum';
}

export interface ProcessStage {
  id: string;
  step: string;
  label: string;
  focus: string;
  iconKey: string;
  summary: string;
  outcomes: string[];
  accent: 'cobalt' | 'silver' | 'plum';
}

export interface TimelineEntry {
  period: string;
  title: string;
  organization: string;
  location: string;
  summary: string;
  impact: string;
  tags: string[];
}

export interface CredentialItem {
  category: 'Educación' | 'Reconocimiento' | 'Certificación';
  title: string;
  issuer: string;
  detail: string;
}

export interface StackDomain {
  id: string;
  title: string;
  description: string;
  accent: 'cobalt' | 'silver' | 'plum';
  items: {
    name: string;
    iconKey: string;
    focus: string;
    detail: string;
  }[];
}

export const cvFile = {
  href: '/CV%20-%20JOSUE%20ROYER%20TANTA%20CIEZA.pdf',
  downloadName: 'CV-Josue-Royer-Tanta-Cieza.pdf',
  updatedLabel: 'CV actualizado 2026',
};

export const heroStats = [
  {
    value: '1.er puesto Ing. de Software · UTP (19.42/20)',
    tone: 'cobalt' as const,
  },
  {
    value: '+12 servicios de pagos y finanzas en producción',
    tone: 'silver' as const,
  },
  {
    value: 'Full-Stack en Lumina Core · Fundador de Nulab Studio',
    tone: 'plum' as const,
  },
];

export const wordmarkThemes: WordmarkLetterTheme[] = [
  {
    char: 'I',
    label: 'Luz cobalto',
    accent: '#4c7fcc',
    rimLeft: 'rgba(76, 127, 204, 0.34)',
    rimRight: 'rgba(39, 91, 166, 0.16)',
  },
  {
    char: 'J',
    label: 'Plata estudio',
    accent: '#dce1ee',
    rimLeft: 'rgba(214, 218, 232, 0.26)',
    rimRight: 'rgba(130, 142, 168, 0.18)',
  },
  {
    char: 'o',
    label: 'Cian ártico',
    accent: '#38bdf8',
    rimLeft: 'rgba(56, 189, 248, 0.28)',
    rimRight: 'rgba(37, 99, 235, 0.18)',
  },
  {
    char: 's',
    label: 'Ámbar cálido',
    accent: '#e2c28b',
    rimLeft: 'rgba(226, 194, 139, 0.26)',
    rimRight: 'rgba(161, 118, 63, 0.16)',
  },
  {
    char: 'u',
    label: 'Doble luz',
    accent: '#8eb4eb',
    rimLeft: 'rgba(76, 127, 204, 0.28)',
    rimRight: 'rgba(194, 106, 156, 0.26)',
  },
  {
    char: 'e',
    label: 'Verde esmeralda',
    accent: '#34d399',
    rimLeft: 'rgba(52, 211, 153, 0.25)',
    rimRight: 'rgba(15, 118, 110, 0.18)',
  },
  {
    char: 'e',
    label: 'Carmesí estudio',
    accent: '#f43f5e',
    rimLeft: 'rgba(244, 63, 94, 0.26)',
    rimRight: 'rgba(159, 18, 57, 0.18)',
  },
  {
    char: 'h',
    label: 'Luz ciruela',
    accent: '#c26a9c',
    rimLeft: 'rgba(155, 63, 122, 0.18)',
    rimRight: 'rgba(194, 106, 156, 0.34)',
  },
];

export const skillBadges: SkillBadge[] = [
  {
    name: '.NET',
    side: 'left',
    parallax: 44,
    positionClass: 'left-[16%] top-[21%] lg:left-[23%] lg:top-[20%]',
  },
  {
    name: 'Angular',
    side: 'left',
    parallax: 68,
    positionClass: 'left-[9%] top-[37%] lg:left-[15%] lg:top-[35%]',
  },
  {
    name: 'Spring Boot',
    side: 'left',
    parallax: 34,
    positionClass: 'left-[14%] top-[69%] lg:left-[21%] lg:top-[69%]',
  },
  {
    name: 'Docker',
    side: 'right',
    parallax: 56,
    positionClass: 'right-[16%] top-[21%] lg:right-[23%] lg:top-[20%]',
  },
  {
    name: 'PostgreSQL',
    side: 'right',
    parallax: 74,
    positionClass: 'right-[9%] top-[37%] lg:right-[15%] lg:top-[35%]',
  },
  {
    name: 'Astro',
    side: 'right',
    parallax: 38,
    positionClass: 'right-[14%] top-[69%] lg:right-[21%] lg:top-[69%]',
  },
];

export const engineeringPrinciples: EngineeringPrinciple[] = [
  {
    index: '01',
    title: 'Orden que facilita crecer',
    statement:
      'Organizo cada proyecto en piezas claras e independientes para que sumar funciones sea rápido y seguro, sin rehacer lo que ya funciona.',
    proof: 'Base sólida y fácil de mantener',
    accent: 'cobalt',
  },
  {
    index: '02',
    title: 'Listo para el uso real',
    statement:
      'Pienso pagos, reservas e inventarios asumiendo tráfico real y fallos inesperados, cuidando que ningún pedido ni dato se pierda.',
    proof: 'Estabilidad en momentos clave',
    accent: 'silver',
  },
  {
    index: '03',
    title: 'Interfaces que responden bien',
    statement:
      'Un buen sistema también se nota al usarlo: construyo pantallas claras, cómodas y rápidas para que las personas trabajen sin fricción.',
    proof: 'Diseño cuidado y carga veloz',
    accent: 'plum',
  },
];

export const processStages: ProcessStage[] = [
  {
    id: 'claridad',
    step: '01',
    label: 'Entender el negocio primero',
    focus: 'Alcance y reglas',
    iconKey: 'Postman',
    summary:
      'Antes de escribir código defino qué necesita el equipo, qué procesos son críticos y cómo debe fluir la información entre personas y pantallas.',
    outcomes: ['Reglas claras desde el inicio', 'Menos retrabajo', 'Integraciones ordenadas'],
    accent: 'cobalt',
  },
  {
    id: 'servicios',
    step: '02',
    label: 'Procesos que escalan',
    focus: 'Backend .NET y Java',
    iconKey: 'Azure Functions',
    summary:
      'Separo operaciones sensibles, como cobros, reservas o validaciones, en servicios independientes que responden rápido incluso en horas pico.',
    outcomes: ['Alta disponibilidad', 'Pagos seguros', 'Crecimiento sin frenos'],
    accent: 'cobalt',
  },
  {
    id: 'interfaz',
    step: '03',
    label: 'Experiencia clara y uniforme',
    focus: 'Angular, React y Astro',
    iconKey: 'Angular 21',
    summary:
      'Creo sistemas de componentes propios para que cada pantalla sea consistente, rápida al navegar y cómoda tanto en computadora como en móvil.',
    outcomes: ['Navegación fluida', 'Identidad visual coherente', 'Accesibilidad cuidada'],
    accent: 'silver',
  },
  {
    id: 'datos',
    step: '04',
    label: 'Información siempre íntegra',
    focus: 'Bases de datos y archivos',
    iconKey: 'PostgreSQL',
    summary:
      'Diseño estructuras de datos confiables para registros, pagos y documentos, asegurando respaldo ordenado y búsquedas ágiles.',
    outcomes: ['Cero pérdida de datos', 'Historial verificable', 'Consultas rápidas'],
    accent: 'plum',
  },
  {
    id: 'entrega',
    step: '05',
    label: 'Publicación sin sobresaltos',
    focus: 'Docker y entregas continuas',
    iconKey: 'Docker',
    summary:
      'Preparo entornos reproducibles y revisiones automáticas para que cada mejora llegue a los usuarios sin interrumpir la operación diaria.',
    outcomes: ['Entornos consistentes', 'Menos errores al publicar', 'Actualizaciones rápidas'],
    accent: 'plum',
  },
];

export const timelineEntries: TimelineEntry[] = [
  {
    period: 'Dic 2026 — Actualidad',
    title: 'Fundador e Ingeniero de Software',
    organization: 'Nulab Studio',
    location: 'Lima, Perú',
    summary:
      'Estudio de ingeniería de software enfocado en consultorios, academias y negocios con cobranza recurrente. Diseño y desarrollo directo sin intermediarios: «Software bien hecho, sin vueltas».',
    impact: 'Acompañamiento completo desde el alcance inicial hasta la publicación.',
    tags: ['Producto Web', 'Diseño Editorial', 'Full Stack'],
  },
  {
    period: 'Ene 2026 — Actualidad',
    title: 'Desarrollador Full-Stack',
    organization: 'Lumina Core',
    location: 'Lima, Perú · Remoto',
    summary:
      'Lideré la renovación completa de la interfaz web y construí una librería propia de componentes para unificar el diseño. En paralelo, desarrollé servicios en el servidor y estandaricé la forma de publicar nuevas versiones.',
    impact: 'Una plataforma más rápida, coherente visualmente y sencilla de evolucionar.',
    tags: ['Angular 21', '.NET 8', 'Diseño de UI', 'Docker'],
  },
  {
    period: '2026',
    title: 'Desarrollo e Innovación',
    organization: 'IEEE UTP',
    location: 'Universidad Tecnológica del Perú',
    summary:
      'Participé en la construcción del sistema de elecciones presidenciales de la rama estudiantil, cuidando el diseño de los datos y la privacidad total de cada voto emitido.',
    impact: 'Votaciones anónimas sin duplicados y una plataforma lista para futuras gestiones.',
    tags: ['Java', 'Spring Boot', 'PostgreSQL', 'Trabajo en equipo'],
  },
  {
    period: 'Jun 2025 — Dic 2025',
    title: 'Desarrollador Back-End',
    organization: 'Proyecto Fintech',
    location: 'Lima, Perú · Remoto',
    summary:
      'Construí más de 12 servicios en la nube para procesos financieros diarios e integré la pasarela de pagos Evertec. También ordené la configuración de trabajo del equipo para acelerar la puesta en marcha de nuevos entornos.',
    impact: 'Flujos de pago y procesos financieros estables bajo estándares corporativos.',
    tags: ['.NET 8', 'Nube Azure', 'Pasarela Evertec', 'Seguridad'],
  },
];

export const credentialsList: CredentialItem[] = [
  // Educación
  {
    category: 'Educación',
    title: 'Ingeniería de Software · 1.er puesto de la promoción (1/301)',
    issuer: 'Universidad Tecnológica del Perú (UTP)',
    detail: 'Promedio 19.42 · Décimo Superior · Beca de Excelencia Académica 2026-1',
  },
  // Reconocimientos
  {
    category: 'Reconocimiento',
    title: 'Programa Generación TOP 2026',
    issuer: 'UTP · Campus Lima Sur · Dic 2026',
    detail: 'Diploma de participación por culminar satisfactoriamente el programa de alto desempeño.',
  },
  {
    category: 'Reconocimiento',
    title: 'Finalista Destacado · Hackathon UTP+ by Xpedition 2026',
    issuer: 'UTP+ Xpedition',
    detail: 'Seleccionado entre los mejores proyectos por impacto, claridad y ejecución con Jakky.',
  },
  {
    category: 'Reconocimiento',
    title: 'Participante Reconocido · Hackathon Becas BCP Edición III',
    issuer: 'Centro de InnovaCXión BCP · 2026',
    detail: 'Mención especial por desempeño en el certamen de innovación tecnológica.',
  },
  // Certificaciones
  {
    category: 'Certificación',
    title: 'Aspire Leaders Program 2026',
    issuer: 'Aspire Institute · Dic 2026',
    detail: '40 horas de formación global en liderazgo, comunicación y pensamiento crítico.',
  },
  {
    category: 'Certificación',
    title: 'Arquitectura en la Nube (AWS), Docker y Gestión Scrum',
    issuer: 'Universidad Nacional de Ingeniería (UNI)',
    detail: 'Formación en infraestructura cloud, despliegues y gestión ágil de proyectos.',
  },
  {
    category: 'Certificación',
    title: 'React Avanzado, APIs con Postman y SQL Intermedio',
    issuer: 'DevTalles · Postman · HackerRank',
    detail: 'Especialización en interfaces modernas, integración de servicios y bases de datos.',
  },
];

export const stackDomains: StackDomain[] = [
  {
    id: 'Servidor y Lógica',
    title: 'Servidor y Lógica',
    description: 'El motor detrás de pagos, usuarios y reglas del negocio.',
    accent: 'cobalt',
    items: [
      {
        name: '.NET 8 / C#',
        iconKey: '.NET 8',
        focus: 'Servicios y pagos',
        detail: 'Sistemas empresariales rápidos, procesos en la nube y conexiones seguras',
      },
      {
        name: 'Java / Spring Boot',
        iconKey: 'Spring Boot',
        focus: 'Plataformas web',
        detail: 'Gestión de tiendas, inventarios, votaciones y lógica bien estructurada',
      },
      {
        name: 'APIs REST y GraphQL',
        iconKey: 'GraphQL',
        focus: 'Integraciones',
        detail: 'Conexión clara entre aplicaciones, pasarelas de pago y servicios externos',
      },
    ],
  },
  {
    id: 'Interfaz y Experiencia',
    title: 'Interfaz y Experiencia',
    description: 'Pantallas rápidas, agradables y consistentes en cualquier pantalla.',
    accent: 'silver',
    items: [
      {
        name: 'Angular 21',
        iconKey: 'Angular 21',
        focus: 'Aplicaciones web',
        detail: 'Plataformas interactivas de gran escala y librerías de diseño propias',
      },
      {
        name: 'React y TypeScript',
        iconKey: 'React',
        focus: 'Productos dinámicos',
        detail: 'Comparadores visuales, herramientas interactivas y código tipado',
      },
      {
        name: 'Astro y Tailwind CSS',
        iconKey: 'Astro',
        focus: 'Sitios de autor',
        detail: 'Webs ultraligeras, diseño a medida y animaciones fluidas',
      },
    ],
  },
  {
    id: 'Datos y Publicación',
    title: 'Datos y Publicación',
    description: 'Respaldo seguro de la información y lanzamientos ordenados.',
    accent: 'plum',
    items: [
      {
        name: 'PostgreSQL y Supabase',
        iconKey: 'PostgreSQL',
        focus: 'Datos confiables',
        detail: 'Registro íntegro de clientes, pedidos, pagos y reportes rápidos',
      },
      {
        name: 'MongoDB y MinIO',
        iconKey: 'MongoDB',
        focus: 'Contenido y archivos',
        detail: 'Almacenamiento flexible de documentos e imágenes de alto rendimiento',
      },
      {
        name: 'Docker y la Nube',
        iconKey: 'Docker',
        focus: 'Infraestructura',
        detail: 'Entornos reproducibles en Azure, Vercel y servidores corporativos',
      },
      {
        name: 'GitHub Actions y Scrum',
        iconKey: 'GitHub Actions',
        focus: 'Trabajo continuo',
        detail: 'Revisiones automáticas y entregas constantes junto al equipo',
      },
    ],
  },
];

export interface SocialLink {
  label: string;
  iconKey: string;
  handle: string;
  href: string;
  tooltip: string;
  ariaLabel: string;
  accent: string;
}

export const contactInfo = {
  fullName: 'Josue Royer Tanta Cieza',
  email: 'royer.tanta27@gmail.com',
  phoneDisplay: '+51 922 023 393',
  whatsappHref: 'https://wa.me/51922023393',
  location: 'Lima, Perú · Disponible para trabajo remoto',
  availability:
    'Disponible para roles Full-Stack o Backend y para desarrollar aplicaciones web y sistemas a medida para empresas y equipos.',
  socials: [
    {
      label: 'GitHub',
      iconKey: 'GitHub',
      handle: '@iJosueeh',
      href: 'https://github.com/iJosueeh',
      tooltip: 'GitHub',
      ariaLabel: 'GitHub de IJosueeh (se abre en pestaña nueva)',
      accent: '#f2f2f7',
    },
    {
      label: 'LinkedIn',
      iconKey: 'LinkedIn',
      handle: 'in/ijosueeh',
      href: 'https://www.linkedin.com/in/ijosueeh',
      tooltip: 'LinkedIn',
      ariaLabel: 'LinkedIn de Josue Tanta (se abre en pestaña nueva)',
      accent: '#8eb4eb',
    },
    {
      label: 'Instagram',
      iconKey: 'Instagram',
      handle: '@ijosueeh27',
      href: 'https://www.instagram.com/ijosueeh27/',
      tooltip: 'Instagram · @ijosueeh27',
      ariaLabel: 'Instagram @ijosueeh27 (se abre en pestaña nueva)',
      accent: '#f472b6',
    },
    {
      label: 'Discord',
      iconKey: 'Discord',
      handle: 'Nulab Studio',
      href: 'https://discord.com/invite/jhS9QSvCXZ',
      tooltip: 'Discord · Nulab Studio',
      ariaLabel: 'Discord de Nulab Studio (se abre en pestaña nueva)',
      accent: '#8ea1e1',
    },
    {
      label: 'WhatsApp',
      iconKey: 'WhatsApp',
      handle: '+51 922 023 393',
      href: 'https://wa.me/51922023393',
      tooltip: 'WhatsApp',
      ariaLabel: 'WhatsApp +51 922 023 393 (se abre en pestaña nueva)',
      accent: '#4ade80',
    },
  ] satisfies SocialLink[],
};
