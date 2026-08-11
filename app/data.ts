export const images = {
  logo: "/assets/irp-brand/logos/logo-color.png",
  whiteLogo: "/assets/irp-brand/logos/logo-white.png",
  topographyHero: "/assets/irp/airo-assets-images-pages-services-topography-hero.jpg",
  structuralHero: "/assets/irp/airo-assets-images-pages-services-structural-hero.jpg",
  architectureHero: "/assets/irp/airo-assets-images-pages-services-architecture-hero.jpg",
  hydrologyHero: "/assets/irp/airo-assets-images-pages-services-hydrology-hero.jpg",
  homeTopography: "/assets/irp/airo-assets-images-pages-home-features-instant-preview.jpg",
  homeStructural: "/assets/irp/airo-assets-images-pages-home-features-responsive-design.jpg",
  homeArchitecture: "/assets/irp/airo-assets-images-pages-home-features-customizable.jpg",
  homeHydrology: "/assets/irp/airo-assets-images-pages-home-features-hydrology.jpg",
  homeShowcase: "/assets/irp/airo-assets-images-pages-home-showcase.jpg",
  aboutHero: "/assets/irp/airo-assets-images-pages-about-hero.jpg",
  aboutOffice: "/assets/irp/airo-assets-images-pages-about-office.jpg",
  teamDirector: "/assets/irp/airo-assets-images-pages-about-team-director.jpg",
  teamArchitect: "/assets/irp/airo-assets-images-pages-about-team-architect.jpg",
  teamStructural: "/assets/irp/airo-assets-images-pages-about-team-structural.jpg",
  teamTopography: "/assets/irp/airo-assets-images-pages-about-team-topography.jpg",
  teamNoelia: "/assets/irp/airo-assets-images-pages-about-team-noelia-ghyslem.jpg",
  projectParaiso: "/assets/irp/airo-assets-images-pages-projects-fraccionamiento-paraiso-2.jpg",
  projectYaqui: "/assets/irp/airo-assets-images-pages-projects-conavi-zona-yaqui.jpg",
  projectBahia: "/assets/irp/airo-assets-images-pages-projects-conavi-bahia-banderas.jpg",
} as const;

export const navItems = [
  { href: "/servicios", label: "Servicios" },
  { href: "/proyectos", label: "Proyectos" },
  { href: "/nosotros", label: "Nosotros" },
  { href: "/publicaciones", label: "Publicaciones" },
  { href: "/contacto", label: "Contacto" },
];

export const stats = [
  { value: "350+", label: "Proyectos completados" },
  { value: "3+", label: "Años de experiencia" },
  { value: "200+", label: "Clientes satisfechos" },
  { value: "6+", label: "Profesionales" },
];

export const aboutStats = [
  { value: "350+", label: "Proyectos completados" },
  { value: "6+", label: "Profesionales" },
  { value: "15+", label: "Estados" },
  { value: "2023", label: "Fundación" },
];

export const services = [
  {
    id: "topografia",
    title: "Topografía",
    subtitle: "Precisión milimétrica en cada medición",
    summary:
      "Levantamientos topográficos, replanteos, geodesia, control de volúmenes y modelos digitales de terreno con tecnología de campo y gabinete.",
    description:
      "Realizamos levantamientos topográficos con la más alta precisión utilizando tecnología de vanguardia. Nuestros especialistas garantizan datos confiables para cualquier tipo de proyecto, desde obras civiles hasta desarrollos urbanos.",
    image: images.topographyHero,
    iconPrimary: "/assets/irp-brand/icons/topografia-primary.png",
    iconWhite: "/assets/irp-brand/icons/topografia-white.png",
    features: [
      {
        title: "Levantamientos topográficos",
        description:
          "Medición y representación precisa del terreno para proyectos de construcción, urbanización e infraestructura.",
      },
      {
        title: "Replanteo de obras",
        description:
          "Traslado de planos al terreno con exactitud milimétrica para garantizar la correcta ejecución del proyecto.",
      },
      {
        title: "Topografía con drones y LiDAR",
        description:
          "Levantamientos aéreos con DJI Matrice 400 y Zenmuse L3. Procesamos nubes de más de 408 millones de puntos para modelos de terreno de alta resolución.",
      },
      {
        title: "GPS RTK y geodesia",
        description:
          "Posicionamiento de alta precisión con tecnología GPS RTK para proyectos que requieren coordenadas absolutas.",
      },
      {
        title: "Batimetría",
        description:
          "Medición de profundidades en cuerpos de agua para proyectos hidráulicos, portuarios y de dragado.",
      },
      {
        title: "Control de volúmenes",
        description:
          "Cálculo preciso de movimientos de tierra, cortes y rellenos para optimizar costos de construcción.",
      },
    ],
    deliverables: [
      "Planos topográficos digitales (DWG/PDF)",
      "Modelos digitales del terreno (MDT)",
      "Nube de puntos 3D (>400 M puntos)",
      "Memorias de cálculo",
      "Coordenadas georreferenciadas GNSS RTK",
    ],
    technology: [
      "DJI Matrice 400 + Zenmuse L3 (LiDAR)",
      "GPS RTK / GNSS RTK Trimble",
      "Estación Total Leica",
      "Software AutoCAD Civil 3D",
      "Procesamiento LiDAR - hasta 408 M puntos",
    ],
  },
  {
    id: "ingenieria",
    title: "Ingeniería Estructural",
    subtitle: "Estructuras seguras, eficientes y duraderas",
    summary:
      "Diseño, cálculo, supervisión, dictámenes y rehabilitación estructural conforme a criterios técnicos para obra residencial, comercial e industrial.",
    description:
      "Diseñamos y calculamos estructuras que combinan seguridad, funcionalidad y eficiencia. Nuestro equipo cuenta con amplia experiencia en proyectos residenciales, comerciales e industriales, aplicando normas mexicanas e internacionales.",
    image: images.structuralHero,
    iconPrimary: "/assets/irp-brand/icons/ingenieria-primary.png",
    iconWhite: "/assets/irp-brand/icons/ingenieria-white.png",
    features: [
      {
        title: "Diseño estructural",
        description:
          "Cálculo y diseño de estructuras de concreto, acero y mampostería conforme a NTC-RCDF y NMX.",
      },
      {
        title: "Análisis sísmico",
        description:
          "Evaluación del comportamiento estructural ante cargas sísmicas con modelos computacionales avanzados.",
      },
      {
        title: "Supervisión estructural",
        description:
          "Vigilancia técnica durante la construcción para asegurar el cumplimiento del proyecto estructural.",
      },
      {
        title: "Dictámenes estructurales",
        description:
          "Evaluación del estado actual de estructuras existentes, identificando daños y recomendando soluciones.",
      },
      {
        title: "Refuerzo y rehabilitación",
        description:
          "Diseño de soluciones para fortalecer estructuras dañadas o que requieren mayor capacidad de carga.",
      },
      {
        title: "Cimentaciones especiales",
        description:
          "Diseño de pilotes, cajones de cimentación y soluciones para suelos difíciles o de baja capacidad.",
      },
    ],
    deliverables: [
      "Planos estructurales",
      "Memorias de cálculo",
      "Especificaciones técnicas",
      "Modelos 3D BIM",
      "Dictámenes y peritajes",
    ],
    technology: ["SAP2000", "ETABS", "SAFE", "Revit Structure", "AutoCAD Structural"],
  },
  {
    id: "arquitectura",
    title: "Proyectos Arquitectónicos",
    subtitle: "Espacios que inspiran y funcionan",
    summary:
      "Desarrollo arquitectónico desde concepto hasta proyecto ejecutivo, coordinación BIM, visualización y gestión de permisos.",
    description:
      "Creamos proyectos arquitectónicos que equilibran estética, funcionalidad y viabilidad constructiva. Desde la conceptualización hasta la obtención de permisos, acompañamos a nuestros clientes en cada etapa del diseño y la construcción.",
    image: images.architectureHero,
    iconPrimary: "/assets/irp-brand/icons/arquitectura-primary.png",
    iconWhite: "/assets/irp-brand/icons/arquitectura-white.png",
    features: [
      {
        title: "Diseño arquitectónico",
        description:
          "Desarrollo de proyectos desde el concepto hasta el proyecto ejecutivo, adaptados a las necesidades del cliente.",
      },
      {
        title: "Proyectos ejecutivos",
        description:
          "Elaboración de planos arquitectónicos, de instalaciones y detalles constructivos para la ejecución de obra.",
      },
      {
        title: "Gestión de permisos",
        description:
          "Tramitación de licencias de construcción, uso de suelo y demás permisos ante autoridades municipales.",
      },
      {
        title: "Diseño de interiores",
        description:
          "Propuestas de distribución, acabados y mobiliario para espacios residenciales y comerciales.",
      },
      {
        title: "Renders y visualización 3D",
        description:
          "Representaciones fotorrealistas para facilitar la toma de decisiones antes de construir.",
      },
      {
        title: "Modelado BIM",
        description:
          "Modelos de información de construcción para coordinación multidisciplinaria y detección de interferencias.",
      },
    ],
    deliverables: [
      "Planos arquitectónicos completos",
      "Renders fotorrealistas",
      "Modelos BIM",
      "Especificaciones de materiales",
      "Expediente para permisos",
    ],
    technology: ["Revit Architecture", "AutoCAD", "3ds Max", "Lumion", "SketchUp Pro"],
  },
  {
    id: "hidrologia",
    title: "Estudios Hidrológicos",
    subtitle: "Gestión inteligente del agua",
    summary:
      "Análisis hidrológico e hidráulico para drenaje pluvial, canales, zonas de inundación y obras de protección.",
    description:
      "Realizamos estudios hidrológicos e hidráulicos para diseñar obras de drenaje, control de inundaciones y aprovechamiento de recursos hídricos. Nuestros análisis consideran la seguridad de las obras ante eventos meteorológicos extremos.",
    image: images.hydrologyHero,
    iconPrimary: "/assets/irp-brand/icons/hidrologia-primary.png",
    iconWhite: "/assets/irp-brand/icons/hidrologia-white.png",
    features: [
      {
        title: "Análisis de cuencas",
        description:
          "Análisis de cuencas hidrográficas, cálculo de gastos de diseño y modelación de eventos de lluvia-escurrimiento.",
      },
      {
        title: "Hidráulica de canales",
        description:
          "Diseño y análisis de canales, bordos y estructuras hidráulicas para conducción y control de flujos.",
      },
      {
        title: "Drenaje pluvial urbano",
        description:
          "Diseño de sistemas de drenaje para zonas urbanas, considerando el cambio climático y el crecimiento poblacional.",
      },
      {
        title: "Estudios de inundación",
        description:
          "Delimitación de zonas de inundación y análisis de riesgo para proyectos en áreas susceptibles.",
      },
      {
        title: "Modelación hidráulica",
        description:
          "Simulación computacional de flujos en ríos, canales y redes de drenaje con software especializado.",
      },
      {
        title: "Obras de protección",
        description:
          "Diseño de bordos de protección, disipadores de energía y estructuras de control de avenidas.",
      },
    ],
    deliverables: [
      "Informe hidrológico",
      "Modelos hidráulicos HEC-RAS",
      "Planos de obras hidráulicas",
      "Mapas de inundación",
    ],
    technology: ["HEC-HMS", "HEC-RAS", "SWMM", "ArcGIS Hydrology", "AutoCAD Civil 3D"],
  },
];

export const processSteps = [
  ["01", "Consulta inicial", "Reunión para entender tus necesidades, el alcance del proyecto y sus objetivos específicos."],
  ["02", "Propuesta técnica", "Propuesta detallada con alcance, metodología, tiempos y costos."],
  ["03", "Trabajo de campo", "Ejecución de levantamientos, estudios y recopilación de datos en sitio."],
  ["04", "Procesamiento", "Análisis de datos, cálculos y desarrollo técnico del proyecto en gabinete."],
  ["05", "Revisión", "Presentación de avances y ajustes según la retroalimentación del cliente."],
  ["06", "Entrega final", "Entrega de documentos, planos y archivos digitales con soporte post-entrega."],
] as const;

export const projects = [
  {
    year: "2026",
    title: "Supervisión de Obra - Fraccionamiento Paraíso 2",
    location: "Bahía de Banderas, Nayarit",
    image: images.projectParaiso,
    categories: ["Residencial", "Estructural"],
    tags: ["Ingeniería Estructural", "Arquitectura", "Supervisión"],
    description:
      "Supervisión de obra del Fraccionamiento Paraíso 2, asegurando el cumplimiento de especificaciones técnicas, normativas y de calidad en cada etapa constructiva del desarrollo habitacional.",
  },
  {
    year: "2024",
    title: "Programa de Vivienda Nueva CONAVI - Zona Yaqui",
    location: "Zona Yaqui, Sonora",
    image: images.projectYaqui,
    categories: ["Residencial"],
    tags: ["Vivienda", "Arquitectura", "Gestión"],
    description:
      "Construcción de 175 viviendas nuevas para la Comisión Nacional de Vivienda (CONAVI) en la Zona Yaqui, dotando de espacios dignos y funcionales a familias de la región.",
  },
  {
    year: "2023",
    title: "Programa de Mejora Urbana CONAVI - 192 Viviendas",
    location: "Bahía de Banderas, Nayarit",
    image: images.projectBahia,
    categories: ["Residencial"],
    tags: ["Vivienda", "Mejora urbana", "Construcción"],
    description:
      "Desarrollo de 192 viviendas para CONAVI dentro del Programa de Mejora Urbana. El proyecto contempló remodelaciones, ampliaciones y vivienda nueva para mejorar las condiciones habitacionales de familias de Bahía de Banderas.",
  },
];

export const values = [
  ["Misión", "Proveer servicios de topografía, ingeniería estructural, arquitectura y estudios hidrológicos de la más alta calidad, garantizando la seguridad, funcionalidad y estética de cada proyecto con un equipo comprometido y tecnología de vanguardia."],
  ["Visión", "Ser la empresa líder en ingeniería integral en México, reconocida por la excelencia técnica, la innovación y el impacto positivo en el desarrollo urbano y la infraestructura del país."],
  ["Propósito", "Transformar el entorno construido de México con proyectos que mejoren la calidad de vida, respeten el medio ambiente y contribuyan al desarrollo sostenible."],
  ["Excelencia", "Nos comprometemos con los más altos estándares de calidad en cada proyecto que emprendemos."],
  ["Compromiso", "Cada cliente es una prioridad. Nos dedicamos a superar sus expectativas en tiempo y forma."],
  ["Integridad", "Actuamos con honestidad y transparencia en todos nuestros procesos y relaciones profesionales."],
  ["Trabajo en equipo", "Nuestro equipo multidisciplinario colabora para ofrecer soluciones integrales y eficientes."],
] as const;

export const timeline = [
  ["2023", "Fundación de IRP", "Inicio de operaciones en Puerto Vallarta, Jalisco."],
  ["2024", "Primeros proyectos", "Consolidación en topografía, estructura, arquitectura e hidrología en la región."],
  ["2025", "Expansión de servicios", "Incorporación de estudios hidrológicos y proyectos a nivel nacional."],
  ["2026", "Crecimiento continuo", "Más de 350 proyectos completados y 200 clientes satisfechos."],
] as const;

export const team = [
  {
    name: "Ing. Richard Parra",
    role: "Director de Ingeniería",
    image: images.teamDirector,
    detail: "10 años de experiencia",
    skills: ["Ingeniería estructural", "Topografía", "Gestión de proyectos"],
  },
  {
    name: "Arq. Roberto Romo",
    role: "Director de Arquitectura",
    image: images.teamArchitect,
    detail: "30 años de experiencia",
    skills: ["Diseño arquitectónico", "Proyectos urbanos"],
  },
  {
    name: "M.I. Miguel Flores",
    role: "Jefe de Ingeniería Estructural",
    image: images.teamStructural,
    detail: "11 años de experiencia",
    skills: ["Maestría en Ing. Estructural", "Análisis estructural", "Diseño sísmico"],
  },
  {
    name: "Arq. Ángel Gómez",
    role: "Jefe de Arquitectura",
    image: images.teamTopography,
    detail: "10 años de experiencia",
    skills: ["Arquitectura", "Supervisión y gestión de proyectos"],
  },
  {
    name: "Arq. Noelia Ghyslem",
    role: "Supervisora de Proyectos",
    image: images.teamNoelia,
    detail: "Supervisión de obra y control de calidad",
    skills: ["Arquitectura", "Supervisión"],
  },
];

export const affiliations = ["INEGI", "Autodesk", "BIM", "Revit", "Civil 3D"] as const;
