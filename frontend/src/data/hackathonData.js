import { COLORS } from '@constants';
/**
 * Public hackathon copy, general event rules (non-secret), and Ecuador (GMT-5) date formatters.
 * PRD §2.1, §2.2, CA-3; TRD §7.1, §7.2.
 */

export const PUBLIC_TITLE = 'Hackathon de Data Science & IA en AWS';

export const PUBLIC_TEASER =
  'No basta con entrenar un buen modelo en tu laptop… el verdadero reto es desplegarlo en la nube. 🔥 Muy pronto: Hackathon de Data Science & IA en AWS';

export const EVENT_TIMEZONE = 'America/Guayaquil';
export const EVENT_TIMEZONE_LABEL = '(GMT-5)';

export const HACKATHON_REGISTRATION_OPENS_AT = '2026-12-18T10:00:00-05:00';
export const HACKATHON_REGISTRATION_CLOSES_AT = '2027-01-17T10:00:00-05:00';
export const HACKATHON_CHALLENGE_RELEASE_AT = '2027-01-23T09:00:00-05:00';
export const HACKATHON_STAFF_BYPASS_ROLES = new Set(['admin', 'organizer']);

export function isHackathonStaff(role) {
  return Boolean(role && HACKATHON_STAFF_BYPASS_ROLES.has(role));
}

export function isHackathonRouteUnlocked(availableFrom, role, now = new Date()) {
  if (!availableFrom) return true;
  if (isHackathonStaff(role)) return true;
  const openMs = new Date(availableFrom).getTime();
  if (Number.isNaN(openMs)) return true;
  return now.getTime() >= openMs;
}

export const AWS_SERVICES = [
  'AWS Lambda',
  'Amazon SageMaker',
  'Amazon Bedrock',
  'Amazon S3',
  'Amazon DynamoDB',
  'Amazon RDS / Aurora',
  'Amazon API Gateway',
  'Amazon EC2',
  'Amazon ECS / Fargate',
  'Amazon CloudFront',
  'AWS Glue',
  'Amazon Athena',
  'Amazon SQS / SNS',
  'Amazon CloudWatch',
  'AWS Amplify',
];

export const PROJECT_TECHNOLOGIES = [
  'Python',
  'FastAPI',
  'PyTorch',
  'Scikit-learn',
  'Pandas / NumPy',
  'LangChain',
  'React',
  'Node.js',
  'Docker',
  'PostgreSQL',
  'AWS CDK / Terraform',
  'Streamlit',
];

export function serializeStackSelection(awsServices = [], technologies = []) {
  const cleanAws = [...new Set(awsServices.map((s) => s.trim()).filter(Boolean))];
  const cleanTech = [...new Set(technologies.map((s) => s.trim()).filter(Boolean))];

  const parts = [];
  if (cleanAws.length > 0) parts.push(`AWS: ${cleanAws.join(', ')}`);
  if (cleanTech.length > 0) parts.push(`Tech: ${cleanTech.join(', ')}`);
  return parts.join(' | ');
}

export function parseStackSelection(rawString) {
  if (!rawString || typeof rawString !== 'string') {
    return { awsServices: [], technologies: [] };
  }

  const trimmed = rawString.trim();
  if (!trimmed) {
    return { awsServices: [], technologies: [] };
  }

  if (trimmed.includes('AWS:') || trimmed.includes('Tech:')) {
    const awsServices = [];
    const technologies = [];
    for (const part of trimmed.split('|')) {
      const segment = part.trim();
      if (segment.startsWith('AWS:')) {
        awsServices.push(
          ...segment
            .slice(4)
            .split(',')
            .map((s) => s.trim())
            .filter(Boolean)
        );
      } else if (segment.startsWith('Tech:')) {
        technologies.push(
          ...segment
            .slice(5)
            .split(',')
            .map((s) => s.trim())
            .filter(Boolean)
        );
      }
    }
    return {
      awsServices: [...new Set(awsServices)],
      technologies: [...new Set(technologies)],
    };
  }

  const items = trimmed
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
  const awsServices = [];
  const technologies = [];
  for (const item of items) {
    if (
      item.startsWith('AWS ') ||
      item.startsWith('Amazon ') ||
      AWS_SERVICES.includes(item)
    ) {
      awsServices.push(item);
    } else {
      technologies.push(item);
    }
  }
  return {
    awsServices: [...new Set(awsServices)],
    technologies: [...new Set(technologies)],
  };
}

export const GENERAL_EVENT_RULES = [
  {
    num: '01',
    title: 'Equipos de 1 a 5 integrantes',
    description:
      'Regístrate de forma individual o arma tu equipo mediante el código único de invitación antes de la apertura del reto.',
  },
  {
    num: '02',
    title: 'Despliegue exclusivo en servicios de AWS',
    description:
      'La solución debe desplegarse únicamente sobre infraestructura y servicios de AWS, declarando en la entrega tanto los servicios AWS como las tecnologías empleadas.',
  },
  {
    num: '03',
    title: 'Repositorio público y enlaces externos',
    description:
      'Todo el código fuente debe alojarse en un repositorio público de GitHub junto con enlaces externos a arquitectura y demo; no se suben binarios pesados al servidor.',
  },
  {
    num: '04',
    title: 'Pitch presencial de 3 minutos',
    description:
      'Cada equipo presenta su solución funcional y arquitectura AWS ante el jurado calificador al cierre de la jornada.',
  },
];

function parseIsoDate(iso) {
  if (!iso) return null;
  const date = new Date(iso);
  return Number.isNaN(date.getTime()) ? null : date;
}

export function formatEventDateBadge(iso) {
  const date = parseIsoDate(iso);
  if (!date) return null;
  const formatted = new Intl.DateTimeFormat('es-EC', {
    timeZone: EVENT_TIMEZONE,
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(date);
  return `${formatted.toUpperCase()} · GUAYAQUIL`;
}

export function formatEventDateLong(iso) {
  const date = parseIsoDate(iso);
  if (!date) return null;
  const formatted = new Intl.DateTimeFormat('es-EC', {
    timeZone: EVENT_TIMEZONE,
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(date);
  return formatted.charAt(0).toUpperCase() + formatted.slice(1);
}

export function formatEventTimeRange(releaseIso, deadlineIso) {
  const release = parseIsoDate(releaseIso);
  const deadline = parseIsoDate(deadlineIso);
  if (!release || !deadline) return null;

  const fmt = new Intl.DateTimeFormat('es-EC', {
    timeZone: EVENT_TIMEZONE,
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  });
  return `${fmt.format(release)} - ${fmt.format(deadline)} ${EVENT_TIMEZONE_LABEL}`;
}

export function formatEventDateTime(iso) {
  const date = parseIsoDate(iso);
  if (!date) return null;
  const formatted = new Intl.DateTimeFormat('es-EC', {
    timeZone: EVENT_TIMEZONE,
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).format(date);
  return `${formatted} ${EVENT_TIMEZONE_LABEL}`;
}

export function computeTimeLeft(targetIso) {
  const target = parseIsoDate(targetIso);
  if (!target) return null;
  const diff = target.getTime() - Date.now();
  if (diff <= 0) {
    return { days: 0, hours: 0, minutes: 0, seconds: 0 };
  }
  return {
    days: Math.floor(diff / (1000 * 60 * 60 * 24)),
    hours: Math.floor((diff / (1000 * 60 * 60)) % 24),
    minutes: Math.floor((diff / (1000 * 60)) % 60),
    seconds: Math.floor((diff / 1000) % 60),
  };
}


// ============================================================================
// Datos públicos de "Descubre el Hackathon" (sin contenido secreto del reto)
// ============================================================================

export const HACKATHON_GUIDE_STEPS = [
  {
    number: '01',
    dateLabel: '18 dic – 17 ene',
    badge: 'EQUIPOS 1–5',
    title: 'Registro de equipos',
    description:
      'Inscripciones abiertas del 18 de diciembre al 17 de enero: crea tu cuenta, arma tu equipo de 1 a 5 integrantes y genera tu pase QR oficial.',
  },
  {
    number: '02',
    dateLabel: 'Mar 19 ene · Virtual',
    badge: 'APERTURA OFICIAL',
    title: 'Revelación del reto',
    description:
      'El martes 19 se desbloquea el enunciado oficial de Data Science & IA en AWS en simultáneo para todos los equipos.',
  },
  {
    number: '03',
    dateLabel: 'Mar 19 – Jue 21 ene',
    badge: '3 DÍAS VIRTUALES',
    title: 'Desarrollo virtual en AWS',
    description:
      'Tienes 3 días completos de desarrollo virtual para explorar datos, entrenar tu solución y desplegarla exclusivamente en servicios de AWS.',
  },
  {
    number: '04',
    dateLabel: 'Jue 21 ene · Máx. 23:59',
    badge: 'CIERRE DE ENTREGAS',
    title: 'Entrega oficial del proyecto',
    description:
      'Registra tu repositorio público en GitHub, servicios de AWS utilizados y demo hasta el jueves antes del cierre oficial.',
  },
  {
    number: '05',
    dateLabel: 'Sáb 23 ene · 08:00 – 16:30',
    badge: 'PRESENCIAL FCMF',
    title: 'Charlas, pitch presencial y premiación',
    description:
      'Asiste el sábado a la FCMF · UG para el check-in QR, charlas simultáneas en la mañana, ronda de pitches desde las 13:00 y premiación.',
  },
];

export const HACKATHON_VENUE = {
  name: 'Facultad de Ciencias Matemáticas y Físicas · Universidad de Guayaquil',
  shortName: 'FCMF · Universidad de Guayaquil',
  city: 'Guayaquil, Ecuador',
  mapsUrl: 'https://maps.app.goo.gl/LMpV75EVqsmWouZq8',
};

export const HACKATHON_HOOKS = [
  {
    id: 'data-aws',
    title: 'Ciencia de Datos en la nube de AWS',
    description:
      'La base del reto combina análisis de datos, IA y despliegue real sobre servicios de AWS: pasa del notebook a producción.',
  },
  {
    id: 'open-all',
    title: 'Abierto a estudiantes y profesionales',
    description:
      'Participan tanto estudiantes universitarios como profesionales interesados en construir, experimentar y compartir con la comunidad.',
  },
  {
    id: 'learning-prize',
    title: 'El aprendizaje también es un premio',
    description:
      'Más allá del podio, te llevas experiencia real desplegando en AWS, mentoría técnica, portafolio y nuevas conexiones.',
  },
];

export const HACKATHON_RUBRIC_CRITERIA = [
  {
    title: 'Arquitectura Cloud AWS',
    weight: '35%',
    accent: COLORS.awsOrange,
    description:
      'Uso efectivo de servicios Serverless, Data Science, IA o infraestructura AWS bien diseñada y desplegada.',
  },
  {
    title: 'Innovación y Originalidad',
    weight: '25%',
    accent: COLORS.ugBlue,
    description:
      'Propuesta de valor única, creatividad técnica y enfoque diferencial frente al problema planteado.',
  },
  {
    title: 'Viabilidad e Impacto',
    weight: '20%',
    accent: '#16a34a',
    description:
      'Aplicabilidad en el mundo real, sostenibilidad de la solución y resolución concreta del reto.',
  },
  {
    title: 'Pitch y Demostración',
    weight: '20%',
    accent: COLORS.ugNavy,
    description:
      'Claridad al comunicar la solución, evidencia funcional en vivo y respuestas ante el jurado.',
  },
];

export const HACKATHON_AGENDA = [
  {
    time: '08:00 – 08:30',
    room: 'Hall Principal · FCMF',
    title: 'Check-in QR & Acreditación',
    detail: 'Validación de pases digitales QR al ingreso de la facultad, entrega de credenciales y confirmación de asistencia de los equipos.',
    tag: 'ACREDITACIÓN',
    accent: 'blue',
  },
  {
    time: '08:30 – 09:00',
    room: 'Auditorio Principal · FCMF',
    title: 'Inauguración Oficial',
    detail: 'Bienvenida del AWS Student Builder Group UG, autoridades de la FCMF y apertura formal de la jornada presencial del Hackathon.',
    tag: 'INAUGURACIÓN',
    accent: 'orange',
  },
  {
    time: '09:00 – 10:00',
    room: 'Auditorio Principal & Sala AWS · FCMF',
    title: 'Charlas Simultáneas — Bloque 1 (2 tracks)',
    detail: 'Dos charlas técnicas en paralelo (1 hora de duración cada una) sobre arquitectura cloud en AWS, ciencia de datos y experiencias reales de despliegue.',
    tag: 'CHARLAS',
    accent: 'navy',
  },
  {
    time: '10:00 – 11:00',
    room: 'Auditorio Principal & Sala AWS · FCMF',
    title: 'Charlas Simultáneas — Bloque 2 (2 tracks)',
    detail: 'Dos sesiones técnicas simultáneas (1 hora cada una) enfocadas en analítica, inteligencia artificial en AWS y buenas prácticas de ingeniería.',
    tag: 'CHARLAS',
    accent: 'navy',
  },
  {
    time: '11:00 – 12:00',
    room: 'Auditorio Principal & Sala AWS · FCMF',
    title: 'Charlas Simultáneas — Bloque 3 (2 tracks)',
    detail: 'Dos sesiones técnicas en paralelo (1 hora cada una) de comunidad, certificaciones cloud y casos aplicados en la nube de AWS.',
    tag: 'CHARLAS',
    accent: 'navy',
  },
  {
    time: '12:00 – 13:00',
    room: 'Zona de Networking · FCMF',
    title: 'Receso, Almuerzo & Networking',
    detail: 'Pausa comunitaria, foto oficial del evento, intercambio con speakers y jurados, y preparación final antes del inicio de los pitches.',
    tag: 'COMUNIDAD',
    accent: 'emerald',
  },
  {
    time: '13:00 – 15:30',
    room: 'Auditorio Principal · FCMF',
    title: 'Ronda Oficial de Pitches & Demos en Vivo',
    detail: 'Presentación presencial de cada equipo frente al jurado calificador demostrando su solución desplegada en AWS y respondiendo preguntas técnicas.',
    tag: 'PITCHES',
    accent: 'orange',
  },
  {
    time: '15:30 – 16:30',
    room: 'Auditorio Principal · FCMF',
    title: 'Anuncio de Ganadores, Premiación & Cierre',
    detail: 'Consolidación de puntajes, revelación en vivo del podio en el Stage, entrega de premios y certificados, y clausura oficial del Hackathon.',
    tag: 'PREMIACIÓN',
    accent: 'orange',
  },
];

// Perfiles placeholder para reemplazar con el panel oficial de jurados confirmados
export const HACKATHON_JUDGES = [
  {
    id: 'judge-1',
    name: 'Ing. Valeria Mendoza',
    initials: 'VM',
    role: 'Principal Solutions Architect',
    organization: 'Cloud Partner Ecuador',
    specialty: 'Arquitectura Serverless & IA Generativa',
    badge: 'JURADO INVITADO',
    accent: COLORS.ugBlue,
  },
  {
    id: 'judge-2',
    name: 'MSc. Carlos Paredes',
    initials: 'CP',
    role: 'Lead Data Scientist',
    organization: 'FinTech Analytics Latam',
    specialty: 'Machine Learning & MLOps en AWS',
    badge: 'JURADO INVITADO',
    accent: COLORS.awsOrange,
  },
  {
    id: 'judge-3',
    name: 'Ing. Sofía Zambrano',
    initials: 'SZ',
    role: 'AWS Community Builder',
    organization: 'Comunidad Cloud Guayaquil',
    specialty: 'DevOps, Seguridad & Infraestructura como Código',
    badge: 'JURADO INVITADO',
    accent: COLORS.ugNavy,
  },
  {
    id: 'judge-4',
    name: 'PhD. Ricardo Cevallos',
    initials: 'RC',
    role: 'Docente Investigador IA',
    organization: 'FCMF · Universidad de Guayaquil',
    specialty: 'Ciencia de Datos & Evaluación Académica',
    badge: 'JURADO ACADÉMICO',
    accent: '#0284c7',
  },
  {
    id: 'judge-5',
    name: 'Ing. Andrea Loor',
    initials: 'AL',
    role: 'Senior Data Engineer',
    organization: 'Retail Data Lab',
    specialty: 'Data Lakes, Glue, Athena & Analytics',
    badge: 'JURADO INVITADO',
    accent: '#7c3aed',
  },
  {
    id: 'judge-6',
    name: 'Ing. Mateo Villavicencio',
    initials: 'MV',
    role: 'AI Product Lead',
    organization: 'Startup Studio EC',
    specialty: 'Impacto de Producto & Pitch Técnico',
    badge: 'JURADO INVITADO',
    accent: '#059669',
  },
];

export const HACKATHON_PRIZES = [
  {
    rank: '1.° Lugar',
    tier: 'ORO ABSOLUTO',
    highlight: true,
    accent: COLORS.awsOrange,
    headline: 'Vouchers de Certificación AWS + Kit Pro Builder',
    perks: [
      'Voucher oficial para examen de certificación AWS por integrante',
      'Créditos AWS y acceso extendido a recursos de preparación',
      'Trofeo oficial, reconocimiento destacado y swag exclusivo AWS SBG UG',
    ],
  },
  {
    rank: '2.° Lugar',
    tier: 'PLATA',
    highlight: false,
    accent: COLORS.ugBlue,
    headline: 'Créditos Cloud + Pack Builder Avanzado',
    perks: [
      'Beneficios de formación en AWS Skill Builder y mentoría técnica',
      'Reconocimiento oficial del jurado y certificado de excelencia',
      'Swag oficial de la comunidad AWS Student Builder Group UG',
    ],
  },
  {
    rank: '3.° Lugar',
    tier: 'BRONCE',
    highlight: false,
    accent: COLORS.ugNavy,
    headline: 'Mentoría Técnica + Kit Comunidad SBG',
    perks: [
      'Sesión de revisión de arquitectura y portafolio con mentores',
      'Certificado de podio y mención en canales oficiales del club',
      'Swag oficial de la comunidad AWS Student Builder Group UG',
    ],
  },
];

export const HACKATHON_SPONSORS = [
  {
    name: 'Universidad de Guayaquil · FCMF',
    tag: 'ALIADO ACADÉMICO',
    description: 'Facultad de Ciencias Matemáticas y Físicas — impulso académico y espacio presencial del evento.',
  },
  {
    name: 'AWS Cloud Clubs & Partners',
    tag: 'CLOUD PARTNER',
    description: 'Apoyo con créditos AWS, mentoría de arquitectura y recursos educativos para builders.',
  },
  {
    name: 'Sponsor Tecnológico #1',
    tag: 'SPONSOR',
    description: 'Espacio reservado para empresa aliada del ecosistema tecnológico y cloud de Guayaquil.',
  },
  {
    name: 'Sponsor Comunitario #2',
    tag: 'COMUNIDAD',
    description: 'Espacio reservado para aliados de innovación, talento y difusión estudiantil.',
  },
];

export const HACKATHON_FAQS = [
  {
    q: '¿De cuántos integrantes pueden ser los equipos?',
    a: 'Cada equipo puede tener entre 1 y 5 integrantes. Un líder crea el equipo en la sección Inscripción y comparte el código de 6 caracteres para que sus compañeros se unan.',
  },
  {
    q: '¿Qué servicios cloud están permitidos para desplegar la solución?',
    a: 'Todas las soluciones deben desplegarse exclusivamente sobre servicios de AWS (por ejemplo Lambda, API Gateway, S3, Bedrock, SageMaker, DynamoDB, Aurora/RDS, ECS/Fargate o Amplify). En tu entrega deberás declarar los servicios AWS y tecnologías usadas.',
  },
  {
    q: '¿Cuándo se revela el reto y cuánto tiempo hay para desarrollar?',
    a: 'El reto oficial se revela el martes 19 de enero. Los equipos cuentan con 3 días de desarrollo virtual (martes 19, miércoles 20 y jueves 21) para construir y desplegar su solución en AWS, teniendo como plazo máximo de entrega el jueves 21 antes del pitch presencial del sábado 23.',
  },
  {
    q: '¿Qué pasa si guardo un borrador y llega la hora de cierre de entregas del jueves?',
    a: 'Al llegar la hora oficial de cierre, cualquier borrador guardado se envía automáticamente (auto-submit) para que tu equipo no pierda su trabajo. Aun así, te recomendamos completar y enviar tu entrega oficial con anticipación el jueves.',
  },
  {
    q: '¿Cómo evalúa el jurado los proyectos?',
    a: 'Cada jurado califica todas las entregas oficiales en una rúbrica ponderada (escala 1–10) cubriendo innovación, arquitectura AWS, impacto y calidad del pitch. El podio se calcula de forma determinista con las evaluaciones completas.',
  },
  {
    q: '¿Qué debo llevar el día presencial del Hackathon?',
    a: 'Tu pase QR del portal listo para el check-in de ingreso y tu laptop con cargador preparada para proyectar el pitch y mostrar la demo en vivo (recuerda que el repositorio y la entrega oficial se envían previamente hasta el jueves).',
  },
];
