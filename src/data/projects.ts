export interface ProjectMetric {
  label: string;
  value: string;
}

export interface ProjectTradeoff {
  decision: string;
  rationale: string;
  tradeoff: string;
}

export type ProjectVisualKind = 'lumina-core' | 'jaldishop' | 'elecciones-ieee' | 'jakky';

export interface Project {
  slug: string;
  index: string;
  title: string;
  subtitle: string;
  role: string;
  year: string;
  status: string;
  accent: 'cobalt' | 'plum' | 'silver';
  visualKind: ProjectVisualKind;
  stack: string[];
  problem: string;
  decisionSummary: string;
  outcomeSummary: string;
  solution: string;
  architecture: string[];
  tradeoffs: ProjectTradeoff[];
  highlights: string[];
  metrics: ProjectMetric[];
  coverLabel: string;
  repoUrl?: string;
  liveUrl?: string;
}

export const projects: Project[] = [
  {
    slug: 'lumina-core',
    index: '01',
    title: 'Lumina Core',
    subtitle: 'Plataforma web empresarial con sistema visual propio y servicios en .NET 8',
    role: 'Desarrollador Full-Stack',
    year: '2026',
    status: 'En producción',
    accent: 'cobalt',
    visualKind: 'lumina-core',
    stack: ['Angular 21', '.NET 8', 'PostgreSQL', 'MongoDB', 'Docker', 'MinIO'],
    problem:
      'La versión inicial repetía pantallas, tardaba en actualizarse y dificultaba mantener una misma apariencia en todo el producto.',
    decisionSummary:
      'Migré el frontend a Angular 21 con componentes propios reutilizables y ordené el backend en .NET 8 para gestionar datos y archivos de forma estable.',
    outcomeSummary:
      'Pantallas más rápidas, menos código repetido al lanzar cambios y una apariencia uniforme en toda la plataforma.',
    solution:
      'Lideré la migración del frontend a Angular 21 con Signals y construí una librería interna de componentes (botones, inputs, formularios, modales y estados de carga) sin depender de librerías externas. En el servidor ordené la lógica con .NET 8 bajo CQRS y unifiqué el almacenamiento de datos y archivos con PostgreSQL, MongoDB, MinIO y Docker.',
    architecture: [
      'Interfaz renovada en Angular 21 con Signals y componentes propios reutilizables para mantener consistencia visual.',
      'Microservicios en .NET 8 organizados con CQRS (MediatR) para separar lecturas, escrituras y nuevas funciones.',
      'Almacenamiento combinado: PostgreSQL para datos relacionales, MongoDB para contenido flexible y MinIO para archivos.',
      'Publicación estandarizada con contenedores Docker para que el sistema corra igual en cada entorno.',
    ],
    tradeoffs: [
      {
        decision: 'Crear un sistema de diseño propio en vez de depender de una librería externa',
        rationale:
          'Da control total sobre la apariencia, velocidad y accesibilidad sin quedar atado a cambios de terceros.',
        tradeoff:
          'Requiere mantener internamente los componentes base a medida que crece el producto.',
      },
      {
        decision: 'Usar dos tipos de base de datos según la naturaleza de cada información',
        rationale:
          'Permite guardar registros estrictos con seguridad y contenido variable sin forzar una sola estructura.',
        tradeoff:
          'Implica coordinar ambos entornos de forma ordenada en cada despliegue.',
      },
    ],
    highlights: [
      'Interfaz uniforme y más ágil gracias a la librería interna de componentes.',
      'Menos duplicación de código y actualizaciones más rápidas para el equipo.',
      'Despliegues consistentes entre desarrollo y producción mediante Docker.',
    ],
    metrics: [
      { label: 'Interfaz', value: 'Diseño propio' },
      { label: 'Plataforma', value: 'Full Stack' },
      { label: 'Estado', value: 'En producción' },
    ],
    coverLabel: 'LUMINA CORE',
    repoUrl: 'https://github.com/iJosueeh',
  },
  {
    slug: 'jaldishop',
    index: '02',
    title: 'JaldiShop',
    subtitle: 'Plataforma multi-tienda para comercios que venden por WhatsApp',
    role: 'Desarrollador Full-Stack',
    year: '2026',
    status: 'Plataforma SaaS',
    accent: 'plum',
    visualKind: 'jaldishop',
    stack: ['Spring Boot', 'PostgreSQL', 'TypeScript', 'Docker'],
    problem:
      'Los comercios que venden por WhatsApp suelen saturarse en horas pico, perder el control del stock y aceptar más pedidos de los que pueden despachar.',
    decisionSummary:
      'Creé una plataforma multi-tienda en Spring Boot que ordena el catálogo, controla el stock y limita pedidos según la capacidad de cada horario.',
    outcomeSummary:
      'Pedidos organizados por franja horaria, control real del inventario en horas pico y compra rápida desde el celular.',
    solution:
      'Desarrollé una plataforma SaaS multi-tienda pensada para MYPES que atienden por WhatsApp. Cada negocio administra su catálogo, reservas, control de stock y validación de pagos desde un solo panel, con cupos por franja horaria para frenar sobreventas.',
    architecture: [
      'Backend multi-tienda desarrollado en Java y Spring Boot con arquitectura limpia para reservas, inventario y pagos.',
      'Control automático de cupos por franja horaria ajustado a la capacidad real de atención.',
      'Base de datos relacional en PostgreSQL que mantiene separada la operación de cada comercio.',
      'Interfaz web ligera pensada para completar compras en pocos pasos desde el celular.',
    ],
    tradeoffs: [
      {
        decision: 'Organizar los pedidos por franjas horarias con cupo limitado',
        rationale:
          'Acompaña el ritmo real de cocina o despacho del comercio y evita aceptar pedidos imposibles de cumplir.',
        tradeoff:
          'Necesita liberar reservas vencidas de forma automática cuando un cliente abandona el pedido.',
      },
      {
        decision: 'Mantener el cierre por WhatsApp sin obligar a crear cuenta',
        rationale:
          'Reduce el abandono de compra en clientes acostumbrados a pedir directamente por chat.',
        tradeoff:
          'Requiere una confirmación clara del pago dentro del panel del comerciante.',
      },
    ],
    highlights: [
      'Cada comercio administra su catálogo, stock y horarios de forma independiente.',
      'Frena la saturación y las sobreventas en las horas de mayor demanda.',
      'Experiencia web ágil para clientes y gestión sencilla para comerciantes.',
    ],
    metrics: [
      { label: 'Enfoque', value: 'Comercios MYPES' },
      { label: 'Control', value: 'Stock + Horarios' },
      { label: 'Canal', value: 'Web + WhatsApp' },
    ],
    coverLabel: 'JALDISHOP',
    repoUrl: 'https://github.com/iJosueeh',
  },
  {
    slug: 'elecciones-ieee-utp',
    index: '03',
    title: 'Elecciones IEEE UTP',
    subtitle: 'Sistema de votación electrónica para la rama estudiantil de la UTP',
    role: 'Desarrollador Back-End · IEEE UTP',
    year: '2026',
    status: 'Institucional',
    accent: 'cobalt',
    visualKind: 'elecciones-ieee',
    stack: ['Spring Boot', 'PostgreSQL', 'Flyway', 'Git'],
    problem:
      'Una elección estudiantil exige votos anónimos y la seguridad de que ninguna persona pueda votar más de una vez.',
    decisionSummary:
      'Modelé las entidades en Java y PostgreSQL separando el registro de participación del voto emitido, con reglas de negocio que impiden duplicados.',
    outcomeSummary:
      'Votaciones anónimas con registros íntegros y una estructura de datos fácil de mantener en futuras gestiones.',
    solution:
      'Contribuí en el backend de la plataforma electoral de la rama estudiantil IEEE UTP. Me encargué del modelado de entidades del dominio, la depuración de errores y la validación de reglas junto al equipo de Desarrollo e Innovación, registrando cada cambio de esquema con Flyway.',
    architecture: [
      'Modelo de dominio en Java, Spring Boot y PostgreSQL pensado para proteger el anonimato del voto.',
      'Migraciones de base de datos versionadas con Flyway para evitar cambios accidentales en producción.',
      'Reglas estrictas de validación que impiden registros duplicados durante la jornada electoral.',
      'Revisión colaborativa de código para que las próximas directivas mantengan el sistema sin tropiezos.',
    ],
    tradeoffs: [
      {
        decision: 'Desconectar el registro de participación del voto emitido',
        rationale:
          'Protege el anonimato del voto y al mismo tiempo impide que una misma persona vote dos veces.',
        tradeoff:
          'Exige pruebas cuidadosas para garantizar que ambos registros se completen juntos sin fallos.',
      },
      {
        decision: 'Versionar manualmente cada cambio de la base de datos con Flyway',
        rationale:
          'Evita modificaciones accidentales durante una votación oficial y deja un historial auditable.',
        tradeoff:
          'Añade un paso de revisión extra cada vez que evoluciona el modelo de datos.',
      },
    ],
    highlights: [
      'Integridad comprobada en registros y votaciones estudiantiles anónimas.',
      'Código revisado y mejorado junto al equipo de Desarrollo e Innovación.',
      'Base lista para los relevos anuales de directiva en IEEE UTP.',
    ],
    metrics: [
      { label: 'Privacidad', value: 'Voto anónimo' },
      { label: 'Alcance', value: 'Rama IEEE UTP' },
      { label: 'Continuidad', value: 'Reutilizable' },
    ],
    coverLabel: 'IEEE UTP',
    repoUrl: 'https://github.com/iJosueeh',
  },
  {
    slug: 'jakky',
    index: '04',
    title: 'Jakky',
    subtitle: 'Guía interactiva para elegir carrera y sede universitaria',
    role: 'Arquitectura Frontend · Finalista',
    year: '2026',
    status: 'Finalista Hackathon',
    accent: 'silver',
    visualKind: 'jakky',
    stack: ['React', 'Vite', 'TypeScript', 'Tailwind CSS', 'Git'],
    problem:
      'Los postulantes comparaban carreras y sedes con datos dispersos, sin ver con claridad las distancias ni qué opciones se ajustaban mejor.',
    decisionSummary:
      'Armé la arquitectura frontend en React por módulos, un comparador visual de carreras y un buscador de cercanía hacia 15 campus universitarios.',
    outcomeSummary:
      'Proyecto elegido Finalista Destacado en la Hackathon UTP+ by Xpedition 2026.',
    solution:
      'Diseñé la base del frontend en React con arquitectura limpia por features para que el equipo avanzara en paralelo durante la competencia. Desarrollé el comparador gráfico de carreras con Recharts, el módulo de proximidad hacia 15 sedes y validaciones automáticas con Husky.',
    architecture: [
      'Frontend organizado por features en React, Vite y Tailwind CSS para trabajar en paralelo sin bloqueos.',
      'Comparador visual con gráficas interactivas (Recharts) para evaluar carreras lado a lado.',
      'Cálculo de proximidad hacia 15 campus universitarios con respuesta inmediata.',
      'Flujos de verificación automáticos con Husky antes de guardar cambios para evitar fallos de último minuto.',
    ],
    tradeoffs: [
      {
        decision: 'Organizar el código por funcionalidad desde la primera hora',
        rationale:
          'Permitió desarrollar el comparador y el buscador de sedes a la vez sin pisarse cambios.',
        tradeoff:
          'Tomó unos minutos adicionales de preparación inicial durante el evento.',
      },
      {
        decision: 'Calcular cercanía de los 15 campus directamente en el navegador',
        rationale:
          'Ofrece resultados al instante sin depender de límites externos de mapas.',
        tradeoff:
          'Prioriza distancia directa y claridad frente a reportes de tráfico en vivo.',
      },
    ],
    highlights: [
      'Reconocido como Finalista Destacado en la Hackathon UTP+ by Xpedition 2026.',
      'Comparación visual clara de carreras y cercanía real hacia 15 campus.',
      'Entrega estable durante la competencia gracias a la división por módulos y pruebas con Husky.',
    ],
    metrics: [
      { label: 'Reconocimiento', value: 'Finalista UTP+' },
      { label: 'Cobertura', value: '15 campus' },
      { label: 'Experiencia', value: 'Comparador visual' },
    ],
    coverLabel: 'JAKKY',
    repoUrl: 'https://github.com/iJosueeh',
  },
];

export function getProjectBySlug(slug: string): Project | undefined {
  return projects.find((project) => project.slug === slug);
}
