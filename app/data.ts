export const images = {
  logo: "/assets/irp-brand/logos/logo-color.png",
  whiteLogo: "/assets/irp-brand/logos/logo-white.png",
  topographyHero: "/assets/irp/topography-dji-hero.webp",
  topographyField: "/assets/irp/topography-l3-field.webp",
  topographyDsm: "/assets/irp/topography-l3-dsm.webp",
  structuralHero: "/assets/irp/airo-assets-images-pages-services-structural-hero.jpg",
  architectureHero: "/assets/irp/airo-assets-images-pages-services-architecture-hero.jpg",
  hydrologyHero: "/assets/irp/airo-assets-images-pages-services-hydrology-hero.jpg",
  homeTopography: "/assets/irp/topography-l3-field.webp",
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
  { value: "4", label: "Disciplinas técnicas" },
  { value: "218", label: "Imágenes RGB con RTK fijo · Singayta" },
  { value: "408 M", label: "Puntos LiDAR · Singayta" },
  { value: "3", label: "Sistemas DJI integrados" },
];

export const aboutStats = [
  { value: "4", label: "Disciplinas coordinadas" },
  { value: "5", label: "Perfiles del equipo" },
  { value: "2023", label: "Inicio de operaciones" },
  { value: "PV", label: "Base en Puerto Vallarta" },
];

export const services = [
  {
    id: "topografia",
    title: "Topografía",
    subtitle: "Captura geoespacial para decisiones de proyecto",
    summary:
      "Levantamientos terrestres y aéreos, geodesia RTK, control de volúmenes y modelos digitales de terreno.",
    description:
      "Integramos captura en campo, control geodésico y procesamiento para producir planos, nubes de puntos y modelos de terreno trazables.",
    image: images.topographyHero,
    iconPrimary: "/assets/irp-brand/icons/topografia-primary.png",
    iconWhite: "/assets/irp-brand/icons/topografia-white.png",
    features: [
      {
        title: "Levantamientos topográficos",
        description:
          "Medición y representación del terreno para proyectos de construcción, urbanización e infraestructura.",
      },
      {
        title: "Replanteo y control de obra",
        description:
          "Localización de ejes, cotas y puntos de control conforme a la información del proyecto.",
      },
      {
        title: "Topografía aérea y LiDAR",
        description:
          "Captura con DJI Matrice 400 y Zenmuse L3 para generar nubes de puntos, ortomosaicos y modelos digitales.",
      },
      {
        title: "Posicionamiento RTK",
        description:
          "Control geoespacial con Estación Multifuncional DJI D-RTK 3 y observaciones vinculadas al sistema de referencia del proyecto.",
      },
      {
        title: "Batimetría",
        description:
          "Medición de profundidades en cuerpos de agua para proyectos hidráulicos, portuarios y de dragado.",
      },
      {
        title: "Control de volúmenes",
        description:
          "Cálculo de cortes, rellenos y superficies comparativas para documentar movimientos de tierra.",
      },
    ],
    deliverables: [
      "Planos topográficos digitales (DWG/PDF)",
      "Modelos digitales del terreno (MDT)",
      "Nubes de puntos 3D",
      "Memorias de cálculo",
      "Coordenadas georreferenciadas GNSS RTK",
    ],
    technology: [
      "DJI Matrice 400",
      "Zenmuse L3",
      "Estación Multifuncional DJI D-RTK 3",
      "DJI Terra",
      "AutoCAD Civil 3D",
    ],
  },
  {
    id: "ingenieria",
    title: "Ingeniería Estructural",
    subtitle: "Criterios técnicos para diseño y evaluación",
    summary:
      "Diseño, cálculo, supervisión, dictámenes y rehabilitación estructural conforme a criterios técnicos para obra residencial, comercial e industrial.",
    description:
      "Desarrollamos análisis, diseño y documentación estructural para obra residencial, comercial e industrial.",
    image: images.structuralHero,
    iconPrimary: "/assets/irp-brand/icons/ingenieria-primary.png",
    iconWhite: "/assets/irp-brand/icons/ingenieria-white.png",
    features: [
      {
        title: "Diseño estructural",
        description:
          "Cálculo y documentación de estructuras de concreto, acero y mampostería conforme al alcance aplicable.",
      },
      {
        title: "Análisis sísmico",
        description:
          "Evaluación del comportamiento estructural ante cargas sísmicas con modelos computacionales avanzados.",
      },
      {
        title: "Supervisión estructural",
        description:
          "Seguimiento técnico durante la construcción y registro de observaciones respecto al proyecto estructural.",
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
    subtitle: "Diseño coordinado para construir",
    summary:
      "Desarrollo arquitectónico desde concepto hasta proyecto ejecutivo, coordinación BIM, visualización y gestión de permisos.",
    description:
      "Desarrollamos proyectos arquitectónicos desde el concepto hasta la documentación ejecutiva y la coordinación de especialidades.",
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
    subtitle: "Análisis del agua y su relación con el proyecto",
    summary:
      "Análisis hidrológico e hidráulico para drenaje pluvial, canales, zonas de inundación y obras de protección.",
    description:
      "Realizamos análisis hidrológicos e hidráulicos para drenaje, conducción, delimitación de inundaciones y obras de protección.",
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
          "Análisis y diseño de sistemas de drenaje para zonas urbanas conforme a las condiciones de la cuenca.",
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
  ["06", "Entrega final", "Integración de documentos, planos y archivos digitales definidos en el alcance."],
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
      "Seguimiento técnico y registro de obra para el desarrollo habitacional Fraccionamiento Paraíso 2.",
  },
  {
    year: "2024",
    title: "Programa de Vivienda - Zona Yaqui",
    location: "Zona Yaqui, Sonora",
    image: images.projectYaqui,
    categories: ["Residencial"],
    tags: ["Vivienda", "Arquitectura", "Gestión"],
    description:
      "Participación técnica en un programa de vivienda para comunidades de la Zona Yaqui, Sonora.",
  },
  {
    year: "2023",
    title: "Programa de Mejora Urbana - Bahía de Banderas",
    location: "Bahía de Banderas, Nayarit",
    image: images.projectBahia,
    categories: ["Residencial"],
    tags: ["Vivienda", "Mejora urbana", "Construcción"],
    description:
      "Intervenciones de vivienda dentro de un programa de mejora urbana en Bahía de Banderas, Nayarit.",
  },
  {
    year: "2026",
    title: "Levantamiento LiDAR - Singayta",
    location: "Singayta, San Blas, Nayarit",
    image: images.topographyDsm,
    categories: ["Topografía"],
    tags: ["DJI Matrice 400", "Zenmuse L3", "Estación Multifuncional DJI D-RTK 3"],
    description:
      "Caso documentado de captura aérea, control RTK y procesamiento LiDAR para generar nube de puntos, ortomosaico y modelos digitales del terreno.",
  },
];

export const values = [
  ["Misión", "Integrar topografía, ingeniería estructural, arquitectura e hidrología en soluciones técnicas claras para cada proyecto."],
  ["Visión", "Consolidar una práctica de ingeniería multidisciplinaria basada en información trazable y coordinación profesional."],
  ["Propósito", "Convertir datos de campo y criterios de diseño en decisiones útiles para planear, construir y operar."],
  ["Rigor técnico", "Documentamos criterios, procesos y entregables de acuerdo con el alcance acordado."],
  ["Comunicación", "Mantenemos una comunicación directa para alinear necesidades, avances y decisiones."],
  ["Integridad", "Actuamos con honestidad y transparencia en todos nuestros procesos y relaciones profesionales."],
  ["Trabajo en equipo", "Coordinamos especialidades para mantener consistencia entre campo, cálculo, diseño y documentación."],
] as const;

export const timeline = [
  ["2023", "Inicio de operaciones", "IRP establece su base de trabajo en Puerto Vallarta, Jalisco."],
  ["Actualidad", "Práctica multidisciplinaria", "Coordinación de topografía, estructura, arquitectura e hidrología."],
  ["Singayta", "Caso LiDAR", "Captura con DJI Matrice 400, Zenmuse L3 y control con Estación Multifuncional DJI D-RTK 3."],
] as const;

export const team = [
  {
    name: "Ing. Richard Parra",
    role: "Director de Ingeniería",
    image: images.teamDirector,
    detail: "Dirección técnica y gestión de proyectos",
    skills: ["Ingeniería estructural", "Topografía", "Gestión de proyectos"],
  },
  {
    name: "Arq. Roberto Romo",
    role: "Director de Arquitectura",
    image: images.teamArchitect,
    detail: "Dirección de diseño y proyectos urbanos",
    skills: ["Diseño arquitectónico", "Proyectos urbanos"],
  },
  {
    name: "M.I. Miguel Flores",
    role: "Jefe de Ingeniería Estructural",
    image: images.teamStructural,
    detail: "Análisis y diseño estructural",
    skills: ["Maestría en Ing. Estructural", "Análisis estructural", "Diseño sísmico"],
  },
  {
    name: "Arq. Ángel Gómez",
    role: "Jefe de Arquitectura",
    image: images.teamTopography,
    detail: "Coordinación arquitectónica y supervisión",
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

export const technicalStack = ["DJI Terra", "AutoCAD Civil 3D", "Revit", "HEC-RAS", "SAP2000"] as const;
