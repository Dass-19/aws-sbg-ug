import { BUILDER } from '@constants';
/**
 * Datos estructurados para la página de Certificaciones AWS (/rewards/certifications).
 * Incluye guías visuales descargables, catálogo de certificaciones con flujos interactivos por rol,
 * pasos de preparación y recursos gratuitos oficiales.
 */

export const STARTING_PROFILES = [
  {
    id: 'new-to-tech',
    label: 'Estudiante / Nuevo en Tech',
    codes: 'CLF-C02 · AIF-C01',
    recommendation: 'Cloud o AI Practitioner',
    detail: 'Valida fundamentos de la nube o IA generativa para abrir camino hacia Associate.',
  },
  {
    id: 'business',
    label: 'Negocio / Gestión',
    codes: 'CLF-C02',
    recommendation: 'Cloud Practitioner',
    detail: 'Mejora la comunicación técnica, estimación de costos y decisiones con equipos.',
  },
  {
    id: 'it-pro',
    label: '1–3 años en IT o STEM',
    codes: 'SAA · DVA · DEA · MLA',
    recommendation: 'Directo a nivel Associate',
    detail: 'Elige tu especialidad: Solutions Architect, Developer, Data o ML Engineer.',
  },
];

export const FEATURED_STUDY_GUIDES = [
  {
    id: 'clf-c02',
    code: 'CLF-C02',
    title: 'AWS Certified Cloud Practitioner',
    level: 'Foundational',
    levelColor: 'bg-slate-100 text-slate-700 border-slate-300',
    duration: '90 min',
    questions: '65 preguntas',
    cost: '$100 USD (Voucher 100% con 21 badges)',
    resourceType: 'image',
    imageSrc: '/images/certifications/cloud-practitioner-clf-c02-guide.webp',
    fileUrl: '/resources/certifications/aws-cloud-practitioner-clf-c02-poster.pdf',
    fileName: 'AWS-Cloud-Practitioner-CLF-C02-Poster.pdf',
    officialUrl: 'https://aws.amazon.com/certification/certified-cloud-practitioner/',
    summary:
      'Póster completo con los servicios esenciales de AWS organizados por categoría (Compute, Storage, Security, Billing, Analytics, ML) y pesos exactos del examen.',
    domains: [
      { name: 'Cloud Technology & Services', pct: 34, color: BUILDER.BLUE },
      { name: 'Security & Compliance', pct: 30, color: BUILDER.PURPLE },
      { name: 'Cloud Concepts', pct: 24, color: BUILDER.GREEN },
      { name: 'Billing, Pricing & Support', pct: 12, color: BUILDER.ORANGE },
    ],
  },
  {
    id: 'aif-c01',
    code: 'AIF-C01',
    title: 'AWS Certified AI Practitioner',
    level: 'Foundational',
    levelColor: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    duration: '90 min',
    questions: '65 preguntas',
    cost: '$100 USD (Voucher 100% con 21 badges)',
    resourceType: 'image',
    imageSrc: '/images/certifications/ai-practitioner-aif-c01-guide.webp',
    fileUrl: '/images/certifications/ai-practitioner-aif-c01-guide.webp',
    fileName: 'AWS-AI-Practitioner-AIF-C01-Study-Guide.webp',
    officialUrl: 'https://aws.amazon.com/certification/certified-ai-practitioner/',
    summary:
      'Guía visual de referencia rápida con todos los servicios de IA Generativa, Machine Learning, Bedrock, SageMaker, seguridad y gobernanza responsable evaluados en el examen.',
    domains: [
      { name: 'Applications of Foundation Models', pct: 28, color: BUILDER.BLUE },
      { name: 'Fundamentals of Generative AI', pct: 24, color: BUILDER.PURPLE },
      { name: 'Fundamentals of AI & ML', pct: 20, color: BUILDER.PINK },
      { name: 'Guidelines for Responsible AI', pct: 14, color: BUILDER.GREEN },
      { name: 'Security, Compliance & Governance', pct: 14, color: BUILDER.ORANGE },
    ],
  },
  {
    id: 'mla-c01',
    code: 'MLA-C01',
    title: 'AWS Certified Machine Learning Engineer - Associate',
    level: 'Associate',
    levelColor: 'bg-blue-50 text-sbg-blue border-blue-200',
    duration: '130 min',
    questions: '65 preguntas',
    cost: '$150 USD',
    resourceType: 'image',
    imageSrc: '/images/certifications/ml-associate-mla-c01-guide.webp',
    fileUrl: '/images/certifications/ml-associate-mla-c01-guide.webp',
    fileName: 'AWS-ML-Engineer-Associate-MLA-C01-Study-Guide.webp',
    officialUrl: 'https://aws.amazon.com/certification/certified-machine-learning-engineer-associate/',
    summary:
      'Mapa de servicios para ingeniería de ML en producción: preparación de datos (Glue, EMR, Feature Store), entrenamiento con SageMaker, MLOps, despliegue y monitoreo.',
    domains: [
      { name: 'Data Preparation for ML', pct: 28, color: BUILDER.BLUE },
      { name: 'ML Model Development', pct: 26, color: BUILDER.PURPLE },
      { name: 'Monitoring, Maintenance & Security', pct: 24, color: BUILDER.PINK },
      { name: 'Deployment & Orchestration', pct: 22, color: BUILDER.ORANGE },
    ],
  },
];

/**
 * Catálogo de nodos individuales para el explorador interactivo de flujos de certificación.
 */
export const CERTIFICATION_CATALOG = {
  'clf-c02': {
    code: 'CLF-C02',
    name: 'Cloud Practitioner',
    tier: 'Foundational',
    duration: '90 min',
    cost: '$100 USD',
    voucherEligible: true,
    focus: 'Conceptos cloud, modelo de responsabilidad compartida, servicios core de AWS, facturación y soporte.',
    officialUrl: 'https://aws.amazon.com/certification/certified-cloud-practitioner/',
  },
  'aif-c01': {
    code: 'AIF-C01',
    name: 'AI Practitioner',
    tier: 'Foundational',
    duration: '90 min',
    cost: '$100 USD',
    voucherEligible: true,
    focus: 'Fundamentos de IA/ML, IA Generativa, modelos fundacionales en Bedrock, IA responsable y gobernanza.',
    officialUrl: 'https://aws.amazon.com/certification/certified-ai-practitioner/',
  },
  'saa-c03': {
    code: 'SAA-C03',
    name: 'Solutions Architect',
    tier: 'Associate',
    duration: '130 min',
    cost: '$150 USD',
    voucherEligible: false,
    focus: 'Diseño de arquitecturas resilientes, seguras, de alto rendimiento y optimizadas en costos sobre AWS.',
    officialUrl: 'https://aws.amazon.com/certification/certified-solutions-architect-associate/',
  },
  'dva-c02': {
    code: 'DVA-C02',
    name: 'Developer',
    tier: 'Associate',
    duration: '130 min',
    cost: '$150 USD',
    voucherEligible: false,
    focus: 'Desarrollo serverless (Lambda, API Gateway, DynamoDB), CI/CD, seguridad de apps y debugging en AWS.',
    officialUrl: 'https://aws.amazon.com/certification/certified-developer-associate/',
  },
  'soa-c02': {
    code: 'SOA-C02',
    name: 'SysOps Administrator',
    tier: 'Associate',
    duration: '130 min',
    cost: '$150 USD',
    voucherEligible: false,
    focus: 'Operación, monitoreo con CloudWatch, automatización con Systems Manager, redes y continuidad operativa.',
    officialUrl: 'https://aws.amazon.com/certification/certified-sysops-admin-associate/',
  },
  'dea-c01': {
    code: 'DEA-C01',
    name: 'Data Engineer',
    tier: 'Associate',
    duration: '130 min',
    cost: '$150 USD',
    voucherEligible: false,
    focus: 'Ingesta, transformación ETL (Glue, EMR, Kinesis), modelado en Redshift/Athena y gobernanza con Lake Formation.',
    officialUrl: 'https://aws.amazon.com/certification/certified-data-engineer-associate/',
  },
  'mla-c01': {
    code: 'MLA-C01',
    name: 'ML Engineer',
    tier: 'Associate',
    duration: '130 min',
    cost: '$150 USD',
    voucherEligible: false,
    focus: 'Preparación de datos, entrenamiento, despliegue, MLOps y monitoreo de modelos con Amazon SageMaker.',
    officialUrl: 'https://aws.amazon.com/certification/certified-machine-learning-engineer-associate/',
  },
  'sap-c02': {
    code: 'SAP-C02',
    name: 'Solutions Architect',
    tier: 'Professional',
    duration: '180 min',
    cost: '$300 USD',
    voucherEligible: false,
    focus: 'Arquitecturas empresariales multi-cuenta, migraciones complejas, redes híbridas y optimización a gran escala.',
    officialUrl: 'https://aws.amazon.com/certification/certified-solutions-architect-professional/',
  },
  'dop-c02': {
    code: 'DOP-C02',
    name: 'DevOps Engineer',
    tier: 'Professional',
    duration: '180 min',
    cost: '$300 USD',
    voucherEligible: false,
    focus: 'Automatización SDLC, IaC avanzada, observabilidad end-to-end, despliegues zero-downtime y gobernanza.',
    officialUrl: 'https://aws.amazon.com/certification/certified-devops-engineer-professional/',
  },
  'scs-c02': {
    code: 'SCS-C02',
    name: 'Security',
    tier: 'Specialty',
    duration: '170 min',
    cost: '$300 USD',
    voucherEligible: false,
    focus: 'Respuesta a incidentes, IAM avanzado, cifrado KMS, seguridad perimetral (WAF/Shield) y cumplimiento.',
    officialUrl: 'https://aws.amazon.com/certification/certified-security-specialty/',
  },
  'ans-c01': {
    code: 'ANS-C01',
    name: 'Advanced Networking',
    tier: 'Specialty',
    duration: '170 min',
    cost: '$300 USD',
    voucherEligible: false,
    focus: 'Diseño de redes híbridas y multi-región (Transit Gateway, Direct Connect, BGP, Route 53 y seguridad de red).',
    officialUrl: 'https://aws.amazon.com/certification/certified-advanced-networking-specialty/',
  },
  'mls-c01': {
    code: 'MLS-C01',
    name: 'Machine Learning',
    tier: 'Specialty',
    duration: '180 min',
    cost: '$300 USD',
    voucherEligible: false,
    focus: 'Ingeniería de datos, modelado estadístico/deep learning avanzado, hiperparámetros y MLOps avanzado.',
    officialUrl: 'https://aws.amazon.com/certification/certified-machine-learning-specialty/',
  },
};

export const ROLE_TRACK_FILTERS = [
  { id: 'all', label: 'Todos' },
  { id: 'Architecture', label: 'Architecture' },
  { id: 'AI/ML', label: 'AI / ML' },
  { id: 'Data Analytics', label: 'Data' },
  { id: 'Development', label: 'Development' },
  { id: 'DevOps', label: 'DevOps' },
  { id: 'Security', label: 'Security' },
  { id: 'Operations', label: 'Operations' },
  { id: 'Networking', label: 'Networking' },
];

export const CERTIFICATION_ROLE_PATHS = [
  {
    id: 'solutions-architect',
    track: 'Architecture',
    role: 'Solutions Architect',
    description:
      'Diseña, desarrolla y gestiona infraestructura cloud escalable y colabora con DevOps en migraciones a AWS.',
    steps: [
      { certId: 'clf-c02', note: 'Opcional si vienes de IT' },
      { certId: 'saa-c03', note: 'Base del rol' },
      { certId: 'sap-c02', note: 'Nivel senior' },
      { certId: 'scs-c02', note: 'Dive Deep' },
    ],
  },
  {
    id: 'application-architect',
    track: 'Architecture',
    role: 'Application Architect',
    description:
      'Diseña arquitectura de aplicaciones empresariales (UI, middleware e infraestructura) altamente confiables y mantenibles.',
    steps: [
      { certId: 'clf-c02', note: 'Opcional si vienes de IT' },
      { certId: 'saa-c03', note: 'Arquitectura core' },
      { certId: 'dva-c02', note: 'Desarrollo cloud' },
      { certId: 'dop-c02', note: 'CI/CD & Ops' },
      { certId: 'sap-c02', note: 'Dive Deep' },
    ],
  },
  {
    id: 'ml-engineer',
    track: 'AI/ML',
    role: 'Machine Learning Engineer',
    description:
      'Investiga, construye y despliega sistemas de IA y pipelines predictivos en producción sobre AWS.',
    steps: [
      { certId: 'aif-c01', note: 'Punto de partida IA' },
      { certId: 'mla-c01', note: 'Base del rol' },
      { certId: 'dea-c01', note: 'Pipelines de datos' },
      { certId: 'mls-c01', note: 'Dive Deep' },
    ],
  },
  {
    id: 'data-engineer',
    track: 'Data Analytics',
    role: 'Cloud Data Engineer',
    description:
      'Automatiza la recolección y procesamiento de datos estructurados y semiestructurados y monitorea pipelines de datos.',
    steps: [
      { certId: 'clf-c02', note: 'Opcional si vienes de IT' },
      { certId: 'saa-c03', note: 'Infraestructura' },
      { certId: 'dea-c01', note: 'Base del rol' },
      { certId: 'scs-c02', note: 'Dive Deep' },
    ],
  },
  {
    id: 'sde',
    track: 'Development',
    role: 'Software Development Engineer',
    description:
      'Desarrolla, construye y mantiene software nativo en la nube a través de plataformas y servicios distribuidos.',
    steps: [
      { certId: 'clf-c02', note: 'Opcional si vienes de IT' },
      { certId: 'dva-c02', note: 'Base del rol' },
      { certId: 'dop-c02', note: 'Nivel senior' },
    ],
  },
  {
    id: 'devops-engineer',
    track: 'DevOps',
    role: 'Cloud DevOps Engineer',
    description:
      'Diseña y opera despliegues híbridos/cloud automatizados con pipelines CI/CD e infraestructura como código.',
    steps: [
      { certId: 'clf-c02', note: 'Opcional si vienes de IT' },
      { certId: 'dva-c02', note: 'CI/CD & Apps' },
      { certId: 'soa-c02', note: 'Opcional · Ops' },
      { certId: 'dop-c02', note: 'Dive Deep' },
    ],
  },
  {
    id: 'devsecops',
    track: 'DevOps',
    role: 'DevSecOps Engineer',
    description:
      'Acelera la adopción cloud integrando seguridad continua y controles automatizados dentro de los flujos CI/CD.',
    steps: [
      { certId: 'clf-c02', note: 'Opcional si vienes de IT' },
      { certId: 'soa-c02', note: 'Operaciones' },
      { certId: 'dop-c02', note: 'Automatización' },
      { certId: 'scs-c02', note: 'Dive Deep' },
    ],
  },
  {
    id: 'security-engineer',
    track: 'Security',
    role: 'Cloud Security Engineer',
    description:
      'Diseña arquitecturas de ciberseguridad, gobernanza, cumplimiento y respuesta ante incidentes en entornos AWS.',
    steps: [
      { certId: 'clf-c02', note: 'Opcional si vienes de IT' },
      { certId: 'saa-c03', note: 'Arquitectura segura' },
      { certId: 'scs-c02', note: 'Base del rol' },
      { certId: 'sap-c02', note: 'Dive Deep' },
    ],
  },
  {
    id: 'cloud-engineer',
    track: 'Operations',
    role: 'Cloud Engineer / SysAdmin',
    description:
      'Implementa, automatiza y opera infraestructura en red, observabilidad y continuidad operativa en AWS.',
    steps: [
      { certId: 'clf-c02', note: 'Opcional si vienes de IT' },
      { certId: 'soa-c02', note: 'Base del rol' },
      { certId: 'dop-c02', note: 'Nivel senior' },
      { certId: 'ans-c01', note: 'Dive Deep' },
    ],
  },
  {
    id: 'network-engineer',
    track: 'Networking',
    role: 'Network Engineer',
    description:
      'Diseña e implementa redes híbridas, VPCs multi-cuenta, conectividad dedicada y seguridad perimetral en la nube.',
    steps: [
      { certId: 'clf-c02', note: 'Opcional si vienes de IT' },
      { certId: 'saa-c03', note: 'Redes core' },
      { certId: 'ans-c01', note: 'Base del rol' },
      { certId: 'scs-c02', note: 'Dive Deep' },
    ],
  },
];

export const EXAM_PREP_STEPS = [
  {
    num: '01',
    title: 'Conoce la guía del examen y preguntas tipo',
    detail: 'Descarga la Exam Guide oficial y revisa los dominios con mayor peso antes de estudiar al azar.',
  },
  {
    num: '02',
    title: 'Estudia los temas en AWS Skill Builder',
    detail: 'Usa tu suscripción gratuita de Student Rewards para completar cursos digitales y Builder Labs prácticos.',
  },
  {
    num: '03',
    title: 'Completa el Exam Prep Plan oficial',
    detail: 'Refuerza conceptos clave con el curso oficial de preparación y los cuestionarios por dominio.',
  },
  {
    num: '04',
    title: 'Mide tu nivel con Official Practice Exams',
    detail: 'Simula el tiempo y formato real del examen antes de agendar tu fecha y usar tu voucher.',
  },
];

export const FREE_OFFICIAL_RESOURCES = [
  {
    title: 'Portal Oficial de AWS Certification',
    desc: 'Exam Guides en PDF, preguntas de muestra oficiales, políticas y programación de exámenes.',
    url: 'https://aws.amazon.com/certification/',
    tag: 'OFICIAL AWS',
  },
  {
    title: 'AWS Skill Builder — Exam Prep',
    desc: 'Planes de preparación gratuitos y exámenes de práctica oficiales incluidos con tu cuenta de Skill Builder.',
    url: 'https://skillbuilder.aws/',
    tag: 'SKILL BUILDER',
  },
  {
    title: 'AWS Ramp-Up Guides',
    desc: 'Guías curadas por rol (Cloud Practitioner, Architect, Data, AI/ML, Security) con lecturas y laboratorios.',
    url: 'https://aws.amazon.com/training/ramp-up-guides/',
    tag: 'RAMP-UP',
  },
  {
    title: 'AWS Well-Architected Framework',
    desc: 'Los 6 pilares de arquitectura en AWS: lectura obligatoria para CLF-C02 y todos los exámenes Associate/Pro.',
    url: 'https://docs.aws.amazon.com/wellarchitected/latest/framework/welcome.html',
    tag: 'WHITEPAPER',
  },
];
