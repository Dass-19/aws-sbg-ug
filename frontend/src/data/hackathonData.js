/**
 * Public hackathon copy, general event rules (non-secret), and Ecuador (GMT-5) date formatters.
 * PRD §2.1, §2.2, CA-3; TRD §7.1, §7.2.
 */

export const PUBLIC_TITLE = 'Hackathon de Data Science & IA en AWS';

export const PUBLIC_TEASER =
  'No basta con entrenar un buen modelo en tu laptop… el verdadero reto es desplegarlo en la nube. 🔥 Muy pronto: Hackathon de Data Science & IA en AWS';

export const EVENT_TIMEZONE = 'America/Guayaquil';
export const EVENT_TIMEZONE_LABEL = '(GMT-5)';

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
    dateLabel: 'Hasta 22 ene · 23:59',
    badge: 'EQUIPOS 1–5',
    title: 'Registro de equipos',
    description:
      'Crea tu cuenta en el portal, forma un equipo de 1 a 5 integrantes y genera tu pase QR oficial.',
  },
  {
    number: '02',
    dateLabel: 'Sáb 23 ene · 08:15',
    badge: 'PRESENCIAL FCMF',
    title: 'Acreditación QR',
    description:
      'Presenta tu pase QR en el ingreso del auditorio FCMF · UG y acomódate con tu equipo.',
  },
  {
    number: '03',
    dateLabel: 'Sáb 23 ene · 09:00',
    badge: 'APERTURA OFICIAL',
    title: 'Revelación del reto',
    description:
      'El enunciado oficial de Data Science & IA en AWS se desbloquea en simultáneo para todos.',
  },
  {
    number: '04',
    dateLabel: 'Sáb 23 ene · 18:00',
    badge: 'CIERRE DE ENTREGAS',
    title: 'Entrega en AWS',
    description:
      'Sube tu repositorio público, servicios de AWS desplegados y demo opcional antes de las 18:00 GMT-5.',
  },
  {
    number: '05',
    dateLabel: 'Sáb 23 ene · 18:30',
    badge: 'PITCH & PODIO',
    title: 'Pitch presencial y premios',
    description:
      'Presenta tu solución ante el jurado en 3 minutos y conoce al Top 3 en vivo en el Stage Podio.',
  },
];

export const HACKATHON_AGENDA = [
  {
    time: '08:15 – 08:50',
    title: 'Registro presencial & Check-in QR',
    detail: 'Validación de pases digitales, entrega de credenciales y asignación de mesas en FCMF · UG.',
    tag: 'ACREDITACIÓN',
    accent: 'blue',
  },
  {
    time: '09:00 – 09:30',
    title: 'Kickoff y revelación oficial del reto',
    detail: 'Bienvenida del AWS Student Builder Group UG, reglas del día y desbloqueo del reto en el portal.',
    tag: 'KICKOFF',
    accent: 'orange',
  },
  {
    time: '09:30 – 12:30',
    title: 'Sprint de arquitectura & mentorías AWS',
    detail: 'Diseño de la solución, preparación de datos y acompañamiento técnico con mentores cloud.',
    tag: 'CONSTRUCCIÓN',
    accent: 'navy',
  },
  {
    time: '12:30 – 13:30',
    title: 'Almuerzo & Networking Builder',
    detail: 'Pausa comunitaria, fotos grupales e intercambio con invitados y aliados.',
    tag: 'COMUNIDAD',
    accent: 'emerald',
  },
  {
    time: '13:30 – 17:15',
    title: 'Despliegue exclusivo en AWS y pruebas',
    detail: 'Integración de servicios AWS, pruebas de extremo a extremo y preparación de la demo.',
    tag: 'DESPLIEGUE AWS',
    accent: 'orange',
  },
  {
    time: '17:15 – 18:00',
    title: 'Ventana final de envío (auto-submit 18:00)',
    detail: 'Verificación de repositorio GitHub, arquitectura AWS y envío oficial en el portal.',
    tag: 'CIERRE',
    accent: 'blue',
  },
  {
    time: '18:30 – 19:40',
    title: 'Ronda de Pitches ante el jurado',
    detail: 'Exposiciones de 3 minutos + preguntas técnicas evaluadas con rúbrica ponderada.',
    tag: 'EVALUACIÓN',
    accent: 'navy',
  },
  {
    time: '19:45 – 20:15',
    title: 'Ceremonia Stage Podio & Premiación',
    detail: 'Revelación en vivo del 3.°, 2.° y 1.° lugar, entrega de premios y cierre del evento.',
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
    accent: '#0F47AD',
  },
  {
    id: 'judge-2',
    name: 'MSc. Carlos Paredes',
    initials: 'CP',
    role: 'Lead Data Scientist',
    organization: 'FinTech Analytics Latam',
    specialty: 'Machine Learning & MLOps en AWS',
    badge: 'JURADO INVITADO',
    accent: '#ff9900',
  },
  {
    id: 'judge-3',
    name: 'Ing. Sofía Zambrano',
    initials: 'SZ',
    role: 'AWS Community Builder',
    organization: 'Comunidad Cloud Guayaquil',
    specialty: 'DevOps, Seguridad & Infraestructura como Código',
    badge: 'JURADO INVITADO',
    accent: '#08265E',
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
    accent: '#ff9900',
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
    accent: '#0F47AD',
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
    accent: '#08265E',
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
    tier: 'Organiza & Sede Académica',
    items: [
      {
        name: 'AWS Student Builder Group UG',
        tag: 'ORGANIZADOR',
        description: 'Comunidad estudiantil oficial de aprendizaje cloud en la Universidad de Guayaquil.',
      },
      {
        name: 'FCMF · Universidad de Guayaquil',
        tag: 'SEDE OFICIAL',
        description: 'Facultad de Ciencias Matemáticas y Físicas — auditorio y laboratorios presenciales.',
      },
    ],
  },
  {
    tier: 'Sponsors & Aliados (Próximamente)',
    items: [
      {
        name: 'AWS Cloud Clubs & Partners',
        tag: 'CLOUD PARTNER',
        description: 'Apoyo con créditos, mentoría de arquitectura y recursos educativos.',
      },
      {
        name: 'Sponsor Tecnológico #1',
        tag: 'GOLD SPONSOR',
        description: 'Espacio reservado para empresa aliada del ecosistema tecnológico de Guayaquil.',
      },
      {
        name: 'Sponsor Comunitario #2',
        tag: 'COMMUNITY PARTNER',
        description: 'Espacio reservado para aliados de innovación, talento y difusión estudiantil.',
      },
    ],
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
    q: '¿Cuándo se revela el enunciado oficial del reto?',
    a: 'El enunciado completo se desbloquea automáticamente el sábado 23 de enero de 2027 a las 09:00 (GMT-5) para todos los participantes registrados en la plataforma.',
  },
  {
    q: '¿Qué pasa si guardo un borrador y llega la hora de cierre (18:00)?',
    a: 'A las 18:00 (GMT-5), cualquier borrador guardado se envía automáticamente (auto-submit) para que tu equipo no pierda su trabajo. Aun así, te recomendamos completar y enviar tu entrega oficial antes de las 17:45.',
  },
  {
    q: '¿Cómo evalúa el jurado los proyectos?',
    a: 'Cada jurado califica todas las entregas oficiales en una rúbrica ponderada (escala 1–10) cubriendo innovación, arquitectura AWS, impacto y calidad del pitch. El podio se calcula de forma determinista con las evaluaciones completas.',
  },
  {
    q: '¿Qué debo llevar el día presencial del Hackathon?',
    a: 'Tu laptop con cargador, tu cuenta activa en el portal con el pase QR listo para el check-in, y tu cuenta de GitHub vinculada para publicar el repositorio del proyecto.',
  },
];
