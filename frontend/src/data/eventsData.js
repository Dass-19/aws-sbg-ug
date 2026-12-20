/**

 * eventsData.js - Eventos organizados y apoyados por AWS SBG UG

 * Incluye galerías de fotos por evento para apertura en modal.

 */



export const NEXT_EVENT = {
  id: 'meetup-317757573',
  isUpcoming: false,
  title: 'Document Modeling con DocumentDB',
  image: '/images/events/document_modeling_documentdb.webp',
  date: '17 de Diciembre, 2026',
  time: '10:00 - 12:00 (ECT)',
  location: 'Google Meet (Virtual)',
  locationUrl: 'https://meet.google.com/ett-pecm-yck',
  modality: 'Virtual',
  level: 'Intermedio (Nivel 200)',
  duration: '90 minutos',
  speaker: { name: 'Ian López', role: 'Director of Events · CDDEIA', avatar: '/images/team/ian_lopez.webp' },
  badge: 'Parte 2 · Grabación',
  badgeColor: 'border-amber-400/40 text-amber-600 bg-amber-400/10',
  description: 'Segunda parte del workshop de bases de datos NoSQL con Ian López: construiremos desde cero un Directorio de Clubes Estudiantiles con Amazon DocumentDB (compatible con MongoDB) y veremos cuándo conviene modelar con documentos anidados en vez de tablas planas.',
  highlights: [
    'Modelado NoSQL: enfoque plano (DynamoDB) frente a documentos anidados',
    'Conexión a un clúster de Amazon DocumentDB en una VPC con AWS CloudShell y mongosh',
    'Práctica real: colección clubs con arreglos de objetos y listas internas',
  ],
  refreshment: false,
  videoUrl: 'https://drive.google.com/file/d/12hmeFtHQVvWcxgSS3kYCoJP_smCqGHwF/view?usp=sharing',
  videoEmbedUrl: 'https://drive.google.com/file/d/12hmeFtHQVvWcxgSS3kYCoJP_smCqGHwF/preview',
  previousPart: {
    eventId: 'meetup-316207246',
    title: 'Workshop: Serverless API con DynamoDB — Campus Event Tracker',
    link: 'https://www.meetup.com/es-ES/aws-sbg-at-university-of-guayaquil/events/316207246/',
    videoUrl: 'https://drive.google.com/file/d/1PRsaoPwPl9Z__-x7qv6i_6utWKZwNO-C/view?usp=sharing',
    videoEmbedUrl: 'https://drive.google.com/file/d/1PRsaoPwPl9Z__-x7qv6i_6utWKZwNO-C/preview',
  },
  link: 'https://www.meetup.com/es-ES/aws-sbg-at-university-of-guayaquil/events/317757573/',
  actionLabel: 'Ver en Meetup',
  gallery: [
    {
      image: '/images/events/document_modeling_documentdb.webp',
      title: 'Afiche Oficial · Document Modeling con DocumentDB',
    },
  ],
};

export const ORGANIZED_EVENTS = [
  NEXT_EVENT,

  {

    id: 'meetup-317080513',

    title: 'Deep Dive: Building on AWS',

    image: '/images/events/deep_dive_building_on_aws.webp',

    date: '7 de Noviembre, 2026',

    time: '10:00 - 12:00 (ECT)',

    location: 'Facultad de Ciencias Matemáticas y Físicas',

    locationUrl: 'https://maps.app.goo.gl/7XxpxZ1KpTFZwq337',

    modality: 'Presencial',

    badge: 'AWS SBG UG · Presencial',

    badgeColor: 'border-sbg-blue/30 text-sbg-blue bg-sbg-blue/10',

    description: 'Sesión técnica avanzada diseñada para profundizar en el diseño e implementación de sistemas escalables, seguros y de alta disponibilidad en AWS, sumergiéndonos directamente en código, patrones de arquitectura y mejores prácticas operativas.',

    highlights: [

      'Arquitecturas modernas y Serverless con AWS Lambda, API Gateway y EventBridge',

      'Persistencia a gran escala (DynamoDB & Aurora) y Seguridad (IAM, KMS y Well-Architected)',

      'Infraestructura como Código (CDK / Terraform) y Observabilidad (CloudWatch & X-Ray)',

    ],

    link: 'https://www.meetup.com/es-ES/aws-sbg-at-university-of-guayaquil/events/317080513/',

    actionLabel: 'Ver en Meetup',

    gallery: [

      {

        image: '/images/events/deep_dive_building_on_aws.webp',

        title: 'Afiche Oficial · Deep Dive: Building on AWS',

      },

      {

        image: '/images/events/gallery/deep_dive_building_on_aws/photo_01.webp',

      },

      {

        image: '/images/events/gallery/deep_dive_building_on_aws/photo_02.webp',

      },

      {

        image: '/images/events/gallery/deep_dive_building_on_aws/photo_03.webp',

      },

      {

        image: '/images/events/gallery/deep_dive_building_on_aws/photo_04.webp',

      },

      {

        image: '/images/events/gallery/deep_dive_building_on_aws/photo_05.webp',

      },

      {

        image: '/images/events/gallery/deep_dive_building_on_aws/photo_06.webp',

      },

      {

        image: '/images/events/gallery/deep_dive_building_on_aws/photo_07.webp',

      },

      {

        image: '/images/events/gallery/deep_dive_building_on_aws/photo_08.webp',

      },

      {

        image: '/images/events/gallery/deep_dive_building_on_aws/photo_09.webp',

      },

    ],

  },

  {

    id: 'meetup-316660032',

    title: 'The history behind the first Cloud Club and the Certified Cloud Practitioner',

    image: '/images/events/the_history_behind.webp',

    date: '25 de Septiembre, 2026',

    time: '18:00 - 20:00 (ECT)',

    location: 'Sesión Online en Vivo',

    modality: 'Online',

    attendees: 20,

    badge: 'AWS SBG UG · Especial',

    badgeColor: 'border-sbg-violet/30 text-sbg-violet bg-sbg-violet/10',

    description: 'Participación especial de Paúl Rizo (Software Engineer UG, AWS Certified Cloud Practitioner y Cloud Clubs Founder Ecuador), compartiendo la historia y retos de crear el primer Cloud Club y las claves para aprobar el examen CLF.',

    highlights: [

      'Historia e impacto detrás del primer Cloud Club en Ecuador',

      'Claves de preparación y consejos para AWS Certified Cloud Practitioner',

      'De la universidad a la ingeniería de software profesional',

      'Espacio de preguntas y respuestas en vivo',

    ],

    link: 'https://www.meetup.com/es-ES/aws-sbg-at-university-of-guayaquil/events/316660032/',

    actionLabel: 'Ver en Meetup',

    videoUrl: 'https://drive.google.com/file/d/1fdURC8Dbxu-NE7uV1XTUtbL-fOvnEd55/view?usp=sharing',

    videoEmbedUrl: 'https://drive.google.com/file/d/1fdURC8Dbxu-NE7uV1XTUtbL-fOvnEd55/preview',

            gallery: [

      {

        image: '/images/events/the_history_behind.webp',

        title: 'Portada Oficial del Evento',

      },

      {

        image: '/images/events/gallery/the_history_behind/photo_01.webp',

      },

      {

        image: '/images/events/gallery/the_history_behind/photo_02.webp',

      },

      {

        image: '/images/events/gallery/the_history_behind/photo_03.webp',

      },

      {

        image: '/images/events/gallery/the_history_behind/photo_04.webp',

      },

      {

        image: '/images/events/gallery/the_history_behind/photo_05.webp',

      },

      {

        image: '/images/events/gallery/the_history_behind/photo_06.webp',

      },

      {

        image: '/images/events/gallery/the_history_behind/photo_07.webp',

      },

      {

        image: '/images/events/gallery/the_history_behind/photo_08.webp',

      },

      {

        image: '/images/events/gallery/the_history_behind/photo_09.webp',

      },

      {

        image: '/images/events/gallery/the_history_behind/photo_10.webp',

      },

    ],

  },

  {

    id: 'meetup-316207246',

    title: 'Workshop: Serverless API con DynamoDB — Campus Event Tracker',

    image: '/images/events/serverless_api.webp',

    date: '28 de Agosto, 2026',

    time: '18:00 - 20:00 (ECT)',

    location: 'Sesión Online en Vivo',

    modality: 'Online',

    attendees: 28,

    badge: 'Hands-on Lab',

    badgeColor: 'border-sky-500/30 text-sky-400 bg-sky-500/10',

    description: 'Construcción de una API REST serverless desde cero conectando Amazon DynamoDB, AWS Lambda y Amazon API Gateway para gestionar eventos en la nube paso a paso.',

    highlights: [

      'Modelado y consultas NoSQL en Amazon DynamoDB (tablas e índices GSI)',

      'Integración de la arquitectura completa: API Gateway → Lambda → DynamoDB',

      'Configuración de accesos y seguridad con AWS IAM',

    ],

    link: 'https://www.meetup.com/es-ES/aws-sbg-at-university-of-guayaquil/events/316207246/',

    actionLabel: 'Ver en Meetup',

    videoUrl: 'https://drive.google.com/file/d/1PRsaoPwPl9Z__-x7qv6i_6utWKZwNO-C/view?usp=sharing',

    videoEmbedUrl: 'https://drive.google.com/file/d/1PRsaoPwPl9Z__-x7qv6i_6utWKZwNO-C/preview',

            gallery: [

      {

        image: '/images/events/serverless_api.webp',

        title: 'Portada Oficial del Workshop',

      },

      {

        image: '/images/events/gallery/serverless_api/photo_01.webp',

      },

      {

        image: '/images/events/gallery/serverless_api/photo_02.webp',

      },

      {

        image: '/images/events/gallery/serverless_api/photo_03.webp',

      },

      {

        image: '/images/events/gallery/serverless_api/photo_04.webp',

      },

    ],

  },

  {

    id: 'meetup-315602173',

    title: 'AWS from Scratch — Fundamentos y Primeros Pasos en la Nube',

    image: '/images/events/aws_from_scratch.webp',

    date: '20 de Julio, 2026',

    time: '10:00 - 12:00 (ECT)',

    location: 'Facultad de Ciencias Matemáticas y Físicas',

    locationUrl: 'https://maps.app.goo.gl/7XxpxZ1KpTFZwq337',

    modality: 'Presencial',

    attendees: 27,

    badge: 'Presencial FCMF',

    badgeColor: 'border-blue-500/30 text-blue-400 bg-blue-500/10',

    description: 'Sesión presencial en la FCMF para entender qué es la nube sin vueltas, explorando servicios clave en AWS Management Console y recursos para estudiantes en AWS Builder Center.',

    highlights: [

      'Cloud Computing sin vueltas: Por qué AWS mueve casi todo Internet',

      'Primeras herramientas: Servicios clave en AWS Management Console',

      'Recursos estudiantiles: AWS Builder Center & Skill Builder',

    ],

    link: 'https://www.meetup.com/es-ES/aws-sbg-at-university-of-guayaquil/events/315602173/',

    actionLabel: 'Ver en Meetup',

            gallery: [

      {

        image: '/images/events/aws_from_scratch.webp',

        title: 'Portada Oficial del Taller',

      },

      {

        image: '/images/events/gallery/aws_from_scratch/photo_01.webp',

      },

      {

        image: '/images/events/gallery/aws_from_scratch/photo_02.webp',

      },

      {

        image: '/images/events/gallery/aws_from_scratch/photo_03.webp',

      },

      {

        image: '/images/events/gallery/aws_from_scratch/photo_04.webp',

      },

      {

        image: '/images/events/gallery/aws_from_scratch/photo_05.webp',

      },

      {

        image: '/images/events/gallery/aws_from_scratch/photo_06.webp',

      },

      {

        image: '/images/events/gallery/aws_from_scratch/photo_07.webp',

      },

      {

        image: '/images/events/gallery/aws_from_scratch/photo_08.webp',

      },

      {

        image: '/images/events/gallery/aws_from_scratch/photo_09.webp',

      },

      {

        image: '/images/events/gallery/aws_from_scratch/photo_10.webp',

      },

      {

        image: '/images/events/gallery/aws_from_scratch/photo_11.webp',

      },

      {

        image: '/images/events/gallery/aws_from_scratch/photo_12.webp',

      },

      {

        image: '/images/events/gallery/aws_from_scratch/photo_13.webp',

      },

      {

        image: '/images/events/gallery/aws_from_scratch/photo_14.webp',

      },

      {

        image: '/images/events/gallery/aws_from_scratch/photo_15.webp',

      },

      {

        image: '/images/events/gallery/aws_from_scratch/photo_16.webp',

      },

      {

        image: '/images/events/gallery/aws_from_scratch/photo_17.webp',

      },

      {

        image: '/images/events/gallery/aws_from_scratch/photo_18.webp',

      },

      {

        image: '/images/events/gallery/aws_from_scratch/photo_19.webp',

      },

      {

        image: '/images/events/gallery/aws_from_scratch/photo_20.webp',

      },

      {

        image: '/images/events/gallery/aws_from_scratch/photo_21.webp',

      },

      {

        image: '/images/events/gallery/aws_from_scratch/photo_22.webp',

      },

      {

        image: '/images/events/gallery/aws_from_scratch/photo_23.webp',

      },

      {

        image: '/images/events/gallery/aws_from_scratch/photo_24.webp',

      },

      {

        image: '/images/events/gallery/aws_from_scratch/photo_25.webp',

      },

      {

        image: '/images/events/gallery/aws_from_scratch/photo_26.webp',

      },

      {

        image: '/images/events/gallery/aws_from_scratch/photo_27.webp',

      },

    ],

  },

  {

    id: 'meetup-313959184',

    title: 'De Cero a Producción: Cómo construir APIs serverless con AWS Lambda',

    image: '/images/events/de_cero_a_produccion.webp',

    date: '1 de Abril, 2026',

    time: '20:00 - 22:00 (ECT)',

    location: 'Sesión Online en Vivo',

    modality: 'Online',

    attendees: 20,

    badge: 'Serverless',

    badgeColor: 'border-cyan-500/30 text-cyan-400 bg-cyan-500/10',

    description: 'Descubre cómo pasar de una idea a una API lista para producción sin servidores, aprendiendo a crear, desplegar y escalar servicios con AWS Lambda optimizando costos y rendimiento.',

    highlights: [

      'Arquitectura de funciones sin servidores con AWS Lambda',

      'Optimización de cold starts y asignación de memoria',

      'Estrategias de despliegue y monitoreo en producción',

    ],

    link: 'https://www.meetup.com/es-ES/aws-sbg-at-university-of-guayaquil/events/313959184/',

    actionLabel: 'Ver en Meetup',

            gallery: [

      {

        image: '/images/events/de_cero_a_produccion.webp',

        title: 'Portada Oficial de la Masterclass',

      },

    ],

  },

  {

    id: 'meetup-313645374',

    title: 'Conociendo la Consola de AWS: Da el Salto a la Nube',

    image: '/images/events/conociendo_la_consola.webp',

    date: '6 de Marzo, 2026',

    time: '20:00 - 22:00 (ECT)',

    location: 'Sesión Online en Vivo',

    modality: 'Online',

    attendees: 10,

    badge: 'Cloud Basics',

    badgeColor: 'border-teal-500/30 text-teal-400 bg-teal-500/10',

    description: 'Navegación por la consola de administración de AWS para crear y gestionar recursos en la nube de forma sencilla, ideal para quienes inician en el ecosistema Cloud.',

    highlights: [

      'Estructura de regiones y zonas de disponibilidad en AWS',

      'Creación de primeros recursos y gestión de límites Free Tier',

      'Buenas prácticas de seguridad inicial con IAM',

    ],

    link: 'https://www.meetup.com/es-ES/aws-sbg-at-university-of-guayaquil/events/313645374/',

    actionLabel: 'Ver en Meetup',

            gallery: [

      {

        image: '/images/events/conociendo_la_consola.webp',

        title: 'Portada Oficial del Taller',

      },

    ],

  },

  {

    id: 'meetup-312069347',

    title: 'Crea tu propio Agente de IA con AWS Bedrock: del concepto al código',

    image: '/images/events/crea_tu_propio_agente.webp',

    date: '21 de Noviembre, 2025',

    time: '20:00 - 21:00 (ECT)',

    location: 'Sesión Online en Vivo',

    modality: 'Online',

    attendees: 17,

    badge: 'Cloud Club · GenAI',

    badgeColor: 'border-sbg-violet/30 text-sbg-violet bg-sbg-violet/10',

    description: 'Charla técnica de la comunidad Cloud Club para dar los primeros pasos creando soluciones con Inteligencia Artificial Generativa y agentes autónomos en la nube con Amazon Bedrock.',

    highlights: [

      'Fundamentos de Modelos Fundacionales (FMs) en Amazon Bedrock',

      'Construcción de Agentes con Bedrock Knowledge Bases',

      'Del prototipo a la integración con APIs de aplicación',

    ],

    link: 'https://www.meetup.com/es-ES/aws-sbg-at-university-of-guayaquil/events/312069347/',

    actionLabel: 'Ver en Meetup',

            gallery: [

      {

        image: '/images/events/crea_tu_propio_agente.webp',

        title: 'Portada Oficial de la Charla',

      },

    ],

  },

  {

    id: 'meetup-309810585',

    title: 'Bienvenido al Cloud Club: Introducción a AWS y al poder de la nube',

    image: '/images/legacy/cloud_club_foundation.webp',

    date: '18 de Julio, 2025',

    time: '20:30 - 21:30 (ECT)',

    location: 'Sesión Online en Vivo',

    modality: 'Online',

    attendees: 15,

    badge: 'Cloud Club Inaugural',

    badgeColor: 'border-sbg-violet/30 text-sbg-violet bg-sbg-violet/10',

    description: 'Primera charla inaugural fundacional de AWS Cloud Club UG. Introducción al cloud computing, servicios esenciales como Amazon S3 y panorama de certificaciones de AWS.',

    highlights: [

      '¿Qué es AWS y por qué lidera la industria?',

      'Introducción a Amazon S3 y almacenamiento cloud',

      'Ruta de certificaciones de AWS y proyección profesional',

    ],

    link: 'https://www.meetup.com/es-ES/aws-sbg-at-university-of-guayaquil/events/309810585/',

    actionLabel: 'Ver en Meetup',

            gallery: [

      {

        image: '/images/legacy/cloud_club_foundation.webp',

        title: 'Portada Oficial Sesión Inaugural',

      },

    ],

  },

];



export const SUPPORTED_EVENTS = [

  {

    id: 'spookython-2026',

    title: 'SpookyThon 2026',

    image: '/images/events/spookython.webp',

    role: 'Delegación AWS SBG UG, Participación & Networking',

    date: '30 de Octubre, 2026',

    location: 'FACCI · ULEAM, Manta',

    modality: 'Híbrido',

    badge: 'Hackathon AWS · Híbrido',

    badgeColor: 'border-amber-500/30 text-amber-600 bg-amber-500/10',

    description: 'Hackathon híbrido y gratuito organizado por AWS Student Builder Group ULEAM para estudiantes de todo Ecuador. Los equipos desarrollaron soluciones cloud-native desde cero en remoto (26–28 de octubre) y defendieron sus proyectos en el pitch presencial final el 30 de octubre en Manta.',

    highlights: [

      'Organizado por AWS Student Builder Group ULEAM en FACCI, Manta (equipos de 1 a 3 integrantes)',

      'Tres pilares de evaluación: arquitectura cloud-native en AWS, impacto comprobable y demo funcional',

      'Pitch presencial de 5 minutos por equipo e intercambio entre comunidades AWS estudiantiles de Ecuador',

    ],

    link: 'https://spookython-three.vercel.app/',

    actionLabel: 'Ver sitio oficial',

    gallery: [

      {

        image: '/images/events/gallery/spookython/photo_02.webp',

        title: 'Delegación AWS SBG UG en SpookyThon 2026 · ULEAM',

      },

      {

        image: '/images/events/gallery/spookython/photo_01.webp',

        title: 'AWS SBG UG en SpookyThon 2026',

      },

    ],

  },

  {

    id: 'mobility-ai-hackathon-ieee-2026',

    title: 'Mobility AI Hackathon (ETCM - IHTC 2026) · IEEE',

    image: '/images/events/mobility_ai_hackathon_ieee_2026.webp',

    role: 'Primer Lugar · Delegación AWS SBG UG',

    date: '20 de Octubre, 2026',

    time: '09:00 - 15:00 (ECT)',

    location: 'Hotel Oro Verde · Guayaquil',

    modality: 'Presencial',

    badge: '1.er Lugar · IEEE',

    badgeColor: 'border-emerald-500/30 text-emerald-600 bg-emerald-500/10',

    description: 'Obtuvimos el primer lugar en el Mobility AI Challenge & Hackathon organizado por IEEE Sección Ecuador (ETCM - IHTC 2026): un espacio de innovación colaborativa para desarrollar soluciones tecnológicas con IA que ayuden a Guayaquil a enfrentar los desafíos de movilidad ante lluvias intensas y el Fenómeno de El Niño.',

    highlights: [

      'Primer lugar en el tribunal de evaluación tras el pitch de 3 minutos',

      'Soluciones de IA orientadas a movilidad, rutas de evacuación, inundaciones y resiliencia urbana en Guayaquil',

      'Jornada con conversatorio de expertos, desarrollo intensivo de prototipos y networking IEEE',

    ],

    gallery: [

      {

        image: '/images/events/gallery/mobility_ai_hackathon_ieee_2026/photo_01.webp',

        title: 'Mobility AI Challenge & Hackathon · ETCM - IHTC 2026 (IEEE)',

      },

      {

        image: '/images/events/gallery/mobility_ai_hackathon_ieee_2026/photo_02.webp',

      },

      {

        image: '/images/events/gallery/mobility_ai_hackathon_ieee_2026/photo_03.webp',

      },

      {

        image: '/images/events/gallery/mobility_ai_hackathon_ieee_2026/photo_04.webp',

      },

      {

        image: '/images/events/gallery/mobility_ai_hackathon_ieee_2026/photo_05.webp',

      },

      {

        image: '/images/events/gallery/mobility_ai_hackathon_ieee_2026/photo_06.webp',

      },

      {

        image: '/images/events/gallery/mobility_ai_hackathon_ieee_2026/photo_07.webp',

      },

      {

        image: '/images/events/gallery/mobility_ai_hackathon_ieee_2026/photo_08.webp',

      },

    ],

  },

  {

    id: 'student-community-day-cuenca-2026',

    title: 'AWS Student Community Day Cuenca',

    image: '/images/events/student_community_day_cuenca_2026.webp',

    role: 'Delegación AWS SBG UG & Networking Estudiantil',

    date: '14 de Noviembre, 2026',

    time: '09:00 - 17:00 (ECT)',

    location: 'Campus Balzay · Universidad de Cuenca',

    modality: 'Presencial & Networking',

    badge: 'Student Community Day',

    badgeColor: 'border-sbg-violet/30 text-sbg-violet bg-sbg-violet/10',

    description: 'El primer AWS Student Community Day enfocado en estudiantes en el Ecuador, organizado por el AWS Student Builder Group de la Universidad de Cuenca. Participamos como delegación de AWS SBG UG compartiendo charlas técnicas, demos y comunidad cloud.',

    highlights: [

      'Primer AWS Student Community Day estudiantil en Ecuador',

      'Charlas técnicas y demostraciones prácticas sobre AWS y Cloud Computing',

      'Integración y networking entre comunidades AWS Student Builder Group del país',

    ],

    link: 'https://ticketin.ec/events/aws-student-community-day-cuenca',

    actionLabel: 'Ver evento en TicketIn',

    gallery: [

      {

        image: '/images/events/student_community_day_cuenca_2026.webp',

        title: 'Afiche Oficial · AWS Student Community Day Cuenca',

      },

      {

        image: '/images/events/gallery/student_community_day_cuenca/photo_01.webp',

        title: 'Delegación AWS SBG UG en AWS Student Community Day Cuenca',

      },

      {

        image: '/images/events/gallery/student_community_day_cuenca/photo_02.webp',

      },

      {

        image: '/images/events/gallery/student_community_day_cuenca/photo_03.webp',

      },

      {

        image: '/images/events/gallery/student_community_day_cuenca/photo_04.webp',

      },

      {

        image: '/images/events/gallery/student_community_day_cuenca/photo_05.webp',

      },

      {

        image: '/images/events/gallery/student_community_day_cuenca/photo_06.webp',

      },

      {

        image: '/images/events/gallery/student_community_day_cuenca/photo_07.webp',

      },

    ],

  },

  {

    id: 'meetup-314902222',

    title: 'AWS Community Day Ecuador 2026 Cuenca',

    image: '/images/events/community_day_cuenca_2026.webp',

    role: 'Delegación UG (Bus Completo), Stand Oficial SBG UG & Networking',

    date: '5 de Septiembre, 2026',

    time: '09:30 - 16:00 (ECT)',

    location: 'Universidad Politécnica Salesiana (Cuenca)',

    modality: 'Presencial & Networking',

    badge: 'Community Day',

    badgeColor: 'border-sbg-violet/30 text-sbg-violet bg-sbg-violet/10',

    description: ' El futuro de la nube vuelve a reunirse. AWS Community Day Ecuador 2026 llega a Cuenca para conectar a líderes, empresas, desarrolladores, estudiantes y comunidades tecnológicas en uno de los encuentros cloud más importantes del país.',

    highlights: [

      'Speakers nacionales e internacionales',

      'Tendencias en Cloud, IA, Ciberseguridad, DevOps y Data',

      'Casos reales de transformación digital e innovación empresarial',

      'Networking con comunidades, empresas y profesionales del ecosistema tech',

      'Oportunidades de colaboración, aprendizaje y crecimiento'

    ],

    link: 'https://www.meetup.com/es-es/aws-ecuador/events/314902222/',

    actionLabel: 'Ver en Meetup',

            gallery: [

      {

        image: '/images/events/community_day_cuenca_2026.webp',

        title: 'Afiche Oficial · AWS Community Day Ecuador 2026',

      },

      {

        image: '/images/events/gallery/community_day/photo_01.webp',

      },

      {

        image: '/images/events/gallery/community_day/photo_02.webp',

      },

      {

        image: '/images/events/gallery/community_day/photo_03.webp',

      },

      {

        image: '/images/events/gallery/community_day/photo_04.webp',

      },

      {

        image: '/images/events/gallery/community_day/photo_05.webp',

      },

      {

        image: '/images/events/gallery/community_day/photo_06.webp',

      },

      {

        image: '/images/events/gallery/community_day/photo_07.webp',

      },

      {

        image: '/images/events/gallery/community_day/photo_08.webp',

      },

      {

        image: '/images/events/gallery/community_day/photo_09.webp',

      },

      {

        image: '/images/events/gallery/community_day/photo_10.webp',

      },

      {

        image: '/images/events/gallery/community_day/photo_11.webp',

      },

    ],

  },

  {

    id: 'meetup-315012075',

    title: 'AWS GenAI Security Day',

    image: '/images/events/genai_security_day.webp',

    role: 'Co-Organización SBG UG, Delegación Estudiantil & Networking',

    date: '18 de Julio, 2026',

    time: '08:30 - 16:00 (ECT)',

    location: 'Universidad Tecnológica ECOTEC, Campus Guayaquil',

    modality: 'Presencial',

    badge: 'GenAI & Security',

    badgeColor: 'border-cyan-500/30 text-cyan-400 bg-cyan-500/10',

    description: 'AWS GenAI Security Day es un evento presencial dedicado a explorar las amenazas, riesgos y mejores prácticas de la Inteligencia Artificial Generativa en AWS. Pensado para profesionales de seguridad cloud, arquitectos, desarrolladores e investigadores que están construyendo, asegurando o auditando soluciones de IA en AWS.',

    highlights: [

      'Un día completo de charlas técnicas, talleres y networking enfocado en cómo construir sistemas de IA seguros, confiables y conformes.',

      'Charlas en español, contenido aplicable, networking con la comunidad.',

    ],

    link: 'https://www.meetup.com/aws-user-group-security-ecuador/events/315012075/',

    actionLabel: 'Ver en Meetup',

            gallery: [

      {

        image: '/images/events/genai_security_day.webp',

        title: 'Afiche Oficial · AWS GenAI Security Day',

      },

      {

        image: '/images/events/gallery/gen_ai_security_day/photo_01.webp',

      },

      {

        image: '/images/events/gallery/gen_ai_security_day/photo_02.webp',

      },

      {

        image: '/images/events/gallery/gen_ai_security_day/photo_03.webp',

      },

      {

        image: '/images/events/gallery/gen_ai_security_day/photo_04.webp',

      },

    ],

  },

  {

    id: 'meetup-313531510',

    title: 'Inspirando Futuras Líderes Extraordinarias',

    image: '/images/events/mujeres_tech.webp',

    role: 'Partícipes, Dinámicas & Networking',

    date: '21 de Marzo, 2026',

    time: '09:00 - 13:00 (ECT)',

    location: 'Universidad Católica Santiago de Guayaquil (UCSG)',

    modality: 'Presencial',

    badge: 'Women in Tech',

    badgeColor: 'border-pink-500/30 text-pink-500 bg-pink-500/10',

    description: 'Inspirando futuras líderes EXTRAORDINARIAS en el mundo Tech es un evento de la comunidad AWS User Group Ecuador creado para empoderar, conectar e impulsar a la próxima generación de mujeres que desean dejar huella en la tecnología, la innovación y la transformación digital.',

    highlights: [

      'La tecnología está transformando el mundo… y el mundo necesita más mujeres liderando esa transformación.',

      'Un espacio para inspirarse, aprender de referentes reales, fortalecer la confianza y descubrir que el liderazgo femenino en tecnología no es el futuro… es el presente.',

      'Estrategias para impulsar la participación de mujeres en carreras STEM',

    ],

    link: 'https://www.meetup.com/es-es/aws-ecuador/events/313531510/',

    actionLabel: 'Ver en Meetup',

            gallery: [

      {

        image: '/images/events/mujeres_tech.webp',

        title: 'Afiche Oficial · Inspirando Futuras Líderes Tech',

      },

      {

        image: '/images/events/gallery/inspirando_futuras_lideres/photo_01.webp',

      },

    ],

  },

  {

    id: 'meetup-312993921',

    title: 'AWS Security Day Ecuador',

    image: '/images/events/security_day_guayaquil.webp',

    role: 'Partícipes & Networking',

    date: '7 de Febrero, 2026',

    time: '10:00 - 16:00 (ECT)',

    location: 'Universidad Politécnica Salesiana (UPS Guayaquil)',

    modality: 'Presencial',

    badge: 'Cloud Security',

    badgeColor: 'border-emerald-500/30 text-emerald-600 bg-emerald-500/10',

    description: 'Asistencia como oyentes en la jornada de seguridad en la nube en la UPS Guayaquil. En este evento conectamos con Paúl Rizo (Software Engineer y Cloud Clubs Founder Ecuador), abriendo el camino para invitarlo a compartir su historia y experiencia en nuestro meetup fundacional.',

    highlights: [

      'Aprendizaje, innovación y comunidad para fortalecer seguridad cloud.',

      'Networking con líderes, expertos y profesionales de seguridad cloud en Ecuador.',

      'Inspiración y motivación para estudiantes que buscan crecer en la industria tecnológica, en especial en el ámbito de la seguridad en la nube.',

    ],

    link: 'https://www.meetup.com/aws-ecuador/events/312993921/',

    actionLabel: 'Ver en Meetup',

            gallery: [

      {

        image: '/images/events/security_day_guayaquil.webp',

        title: 'Afiche Oficial · AWS Security Day Ecuador',

      },

      {

        image: '/images/events/gallery/security_day/photo_01.webp',

      },

      {

        image: '/images/events/gallery/security_day/photo_02.webp',

      },

      {

        image: '/images/events/gallery/security_day/photo_03.webp',

      },

      {

        image: '/images/events/gallery/security_day/photo_04.webp',

      },

      {

        image: '/images/events/gallery/security_day/photo_05.webp',

      },

      {

        image: '/images/events/gallery/security_day/photo_06.webp',

      },

    ],

  },

];

