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
