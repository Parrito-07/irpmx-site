export const images = {
  logo: "/assets/irp/assets-logo_transparent_background.png",
  whiteLogo: "/assets/irp/assets-white_logo_transparent_background.png",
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

export const services = [
  {
    id: "topografia",
    title: "Topografía",
    subtitle: "Precisión milimétrica en cada medición",
    summary:
      "Levantamientos topográficos, replanteos, geodesia, control de volúmenes y modelos digitales de terreno con tecnología de campo y gabinete.",
    image: images.topographyHero,
    features: [
      "Levantamientos topográficos",
      "Replanteo de obras",
      "Topografía con drones y LiDAR",
      "GPS RTK y geodesia",
      "Batimetría",
      "Control de volúmenes",
    ],
    deliverables: [
      "Planos topográficos DWG/PDF",
      "Modelos digitales del terreno",
      "Nube de puntos 3D",
      "Memorias de cálculo",
      "Coordenadas GNSS RTK",
    ],
    technology: [
      "DJI Matrice 400 + Zenmuse L3",
      "GNSS RTK",
      "Estación total",
      "AutoCAD Civil 3D",
      "Procesamiento LiDAR",
    ],
  },
  {
    id: "ingenieria",
    title: "Ingeniería Estructural",
    subtitle: "Estructuras seguras, eficientes y duraderas",
    summary:
      "Diseño, cálculo, supervisión, dictámenes y rehabilitación estructural conforme a criterios técnicos para obra residencial, comercial e industrial.",
    image: images.structuralHero,
    features: [
      "Diseño estructural",
      "Análisis sísmico",
      "Supervisión estructural",
      "Dictámenes estructurales",
      "Refuerzo y rehabilitación",
      "Cimentaciones especiales",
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
    image: images.architectureHero,
    features: [
      "Diseño arquitectónico",
      "Proyectos ejecutivos",
      "Gestión de permisos",
      "Diseño de interiores",
      "Renders y visualización 3D",
      "Modelado BIM",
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
    image: images.hydrologyHero,
    features: [
      "Análisis de cuencas",
      "Hidráulica de canales",
      "Drenaje pluvial urbano",
      "Estudios de inundación",
      "Modelación hidráulica",
      "Obras de protección",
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
  ["01", "Consulta inicial", "Definición de alcance, objetivos, ubicación, tiempos y restricciones del proyecto."],
  ["02", "Propuesta técnica", "Metodología, entregables, calendario y presupuesto en una propuesta clara."],
  ["03", "Trabajo de campo", "Levantamientos, inspecciones y recopilación de información en sitio."],
  ["04", "Procesamiento", "Análisis, cálculo, modelado y desarrollo técnico en gabinete."],
  ["05", "Revisión", "Presentación de avances y ajuste fino con el cliente."],
  ["06", "Entrega final", "Documentos, planos y archivos digitales con soporte post-entrega."],
] as const;

export const projects = [
  {
    year: "2026",
    title: "Supervisión de Obra - Fraccionamiento Paraíso 2",
    location: "Bahía de Banderas, Nayarit",
    image: images.projectParaiso,
    tags: ["Estructural", "Arquitectura", "Supervisión"],
    description:
      "Supervisión de obra del Fraccionamiento Paraíso 2, asegurando cumplimiento de especificaciones técnicas, normativas y calidad constructiva.",
  },
  {
    year: "2024",
    title: "Programa de Vivienda Nueva CONAVI - Zona Yaqui",
    location: "Zona Yaqui, Sonora",
    image: images.projectYaqui,
    tags: ["Vivienda", "Arquitectura", "Gestión"],
    description:
      "Construcción de 175 viviendas nuevas para CONAVI, dotando espacios dignos y funcionales a familias de la región.",
  },
  {
    year: "2023",
    title: "Programa de Mejora Urbana CONAVI - 192 Viviendas",
    location: "Bahía de Banderas, Nayarit",
    image: images.projectBahia,
    tags: ["Vivienda", "Mejora urbana", "Construcción"],
    description:
      "Remodelaciones, ampliaciones y vivienda nueva para mejorar condiciones habitacionales dentro del Programa de Mejora Urbana.",
  },
];

export const values = [
  ["Misión", "Proveer servicios de topografía, ingeniería estructural, arquitectura y estudios hidrológicos con alta calidad, seguridad y tecnología de vanguardia."],
  ["Visión", "Ser una empresa líder en ingeniería integral en México, reconocida por excelencia técnica, innovación e impacto positivo en infraestructura."],
  ["Propósito", "Transformar el entorno construido de México con proyectos que mejoren la calidad de vida y contribuyan al desarrollo sostenible."],
  ["Excelencia", "Trabajar cada proyecto con estándares técnicos claros, precisión y control de calidad."],
  ["Compromiso", "Acompañar al cliente de forma directa, con cumplimiento en tiempo y forma."],
  ["Integridad", "Actuar con transparencia en procesos, alcances y relaciones profesionales."],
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
    detail: "Ingeniería estructural y topografía",
    skills: ["Gestión de proyectos", "Topografía", "Ingeniería estructural"],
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
    skills: ["Análisis estructural", "Diseño sísmico"],
  },
  {
    name: "Arq. Ángel Gómez",
    role: "Jefe de Arquitectura",
    image: images.teamTopography,
    detail: "Supervisión de obra",
    skills: ["Arquitectura", "Gestión de proyectos"],
  },
  {
    name: "Arq. Noelia Ghyslem",
    role: "Supervisora de Proyectos",
    image: images.teamNoelia,
    detail: "Supervisión y control de calidad",
    skills: ["Supervisión", "Control de calidad"],
  },
];
