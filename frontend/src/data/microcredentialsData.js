import { BUILDER } from '@constants';
/**
 * Datos estructurados de la Guía y Ranking de AWS Microcredentials en AWS Skill Builder.
 * Fuente: guía comunitaria AWS SBG UG.
 */

export const SKILL_BUILDER_MICROCREDENTIALS_URL =
  'https://skillbuilder.aws/certification/microcredentials';

export const MICROCREDENTIALS_HIGHLIGHTS = [
  {
    id: 'free',
    label: 'Costo',
    value: '100% Gratuitas',
    detail: 'No requieren suscripción de pago en AWS Skill Builder.',
    accent: 'emerald',
  },
  {
    id: 'hands-on',
    label: 'Formato',
    value: 'Consola AWS Real',
    detail: 'Sin opción múltiple: troubleshooting y despliegue en vivo.',
    accent: 'blue',
  },
  {
    id: 'validation',
    label: 'Evaluación',
    value: '6 a 7 Objetivos',
    detail: 'Botón Validate/Check en tiempo real por cada objetivo.',
    accent: 'purple',
  },
  {
    id: 'cooldown',
    label: 'Reintento',
    value: 'Cooldown 25 días',
    detail: 'Si no apruebas, debes esperar 25 días calendario para reintentar.',
    accent: 'orange',
  },
];

export const DIFFICULTY_FILTERS = [
  { id: 'all', label: 'Todas (10)' },
  { id: 'easy-medium', label: 'Fácil - Media' },
  { id: 'medium', label: 'Media' },
  { id: 'medium-high', label: 'Media - Alta' },
  { id: 'high', label: 'Alta' },
];

export const MICROCREDENTIALS_RANKING = [
  {
    rank: 1,
    num: '01',
    title: 'AWS Incident Response Demonstrated',
    url: 'https://skillbuilder.aws/learn/UQWKF19DT7/aws-incident-response-demonstrated/VH96JY5RJZ',
    difficulty: 'Fácil - Media',
    difficultyTier: 'easy-medium',
    duration: '90 min',
    services: [
      'AWS CloudTrail',
      'AWS IAM',
      'AWS Config',
      'Amazon Athena',
      'Amazon RDS',
      'AWS Systems Manager',
    ],
    objectives:
      'Contención y remediación de un ciberataque multietapa: rastreo de eventos con Athena/CloudTrail, revocación de credenciales comprometidas, cierre de brechas en IAM/RDS y hardening de infraestructura.',
  },
  {
    rank: 2,
    num: '02',
    title: 'AWS Application Networking Demonstrated',
    url: 'https://skillbuilder.aws/learn/EM5GTXEQB6/aws-application-networking-demonstrated/GS9ZN623HY',
    difficulty: 'Fácil - Media',
    difficultyTier: 'easy-medium',
    duration: '90 min',
    services: [
      'Application Load Balancer (ALB)',
      'Amazon ECS',
      'Amazon API Gateway',
      'Amazon VPC Lattice',
      'Amazon CloudWatch',
      'Amazon CloudFront',
    ],
    objectives:
      'Diagnóstico de conectividad y enrutamiento: corrección de Target Groups mal configurados, Security Groups, políticas de caché/origen en CloudFront y comunicación entre servicios mediante VPC Lattice.',
  },
  {
    rank: 3,
    num: '03',
    title: 'AWS Serverless Demonstrated',
    url: 'https://skillbuilder.aws/learn/XV3B4RGA8Q/aws-serverless-demonstrated/BYD5SH8R5C',
    difficulty: 'Media',
    difficultyTier: 'medium',
    duration: '125 min',
    services: [
      'AWS Lambda',
      'Amazon API Gateway',
      'AWS Step Functions',
      'Amazon DynamoDB',
      'Amazon SQS',
      'Amazon EventBridge',
      'Amazon Cognito',
      'AWS IAM',
      'Amazon CloudWatch',
    ],
    objectives:
      'Arquitecturas orientadas a eventos: colas de mensajes fallidos (Dead-Letter Queues - DLQ) en SQS, máquinas de estado en Step Functions, permisos granulares en IAM, variables de entorno y trazabilidad con logs.',
  },
  {
    rank: 4,
    num: '04',
    title: 'AWS Data Visualization Demonstrated',
    url: 'https://skillbuilder.aws/learn/Y2PFJC725K/aws-data-visualization-demonstrated/K817X4D424',
    difficulty: 'Media',
    difficultyTier: 'medium',
    duration: '120 min',
    services: [
      'Amazon QuickSight',
      'Amazon Athena',
      'Amazon Redshift',
      'Amazon S3 (SQL)',
    ],
    objectives:
      'Seguridad a nivel de fila y columna (RLS/CLS), creación de vistas SQL reutilizables, cálculos de tabla (table calculations), formato condicional y pronósticos (ML-powered forecasting) en QuickSight.',
  },
  {
    rank: 5,
    num: '05',
    title: 'AWS Data Lakehouse Demonstrated',
    url: 'https://skillbuilder.aws/learn/CXQUD7AC5F/aws-data-lakehouse-demonstrated/2FNRMHXE62',
    difficulty: 'Media',
    difficultyTier: 'medium',
    duration: '110 min',
    services: [
      'AWS Glue',
      'Apache Iceberg',
      'AWS Lake Formation',
      'Amazon S3',
      'AWS Step Functions',
      'Amazon Data Firehose',
    ],
    objectives:
      'Ingesta ETL en Glue, optimización y compactación de tablas Apache Iceberg, deduplicación de datos, validación de esquemas y gobernanza de permisos en Lake Formation.',
  },
  {
    rank: 6,
    num: '06',
    title: 'AWS Data Streaming Demonstrated',
    url: 'https://skillbuilder.aws/learn/D5KCRHGVJ3/aws-data-streaming-demonstrated/8J9N6ZT5R4',
    difficulty: 'Media - Alta',
    difficultyTier: 'medium-high',
    duration: '140 min',
    services: [
      'Amazon Kinesis Data Streams',
      'Amazon Managed Service for Apache Flink',
      'Amazon Data Firehose',
      'Amazon MSK',
      'AWS Glue',
      'Amazon CloudWatch',
    ],
    objectives:
      'Escalamiento de shards para picos de tráfico, recuperación ante fallos (checkpointing) en Flink, manejo de mensajes corruptos (poison-pill), conversión a formato Parquet y particionamiento eficiente.',
  },
  {
    rank: 7,
    num: '07',
    title: 'AWS Agentic AI Demonstrated',
    url: 'https://skillbuilder.aws/learn/GTGKXBWUGU/aws-agentic-ai-demonstrated/SJK9ZKVCYU',
    difficulty: 'Media - Alta',
    difficultyTier: 'medium-high',
    duration: '130 min',
    services: [
      'Amazon Bedrock (Agents, Knowledge Bases, Guardrails, AgentCore)',
      'AWS Lambda',
      'Amazon API Gateway',
      'Amazon DynamoDB',
      'Amazon S3',
      'Amazon CloudFront',
    ],
    objectives:
      'Migración y reparación de agentes supervisores y especialistas, integración de Action Groups mediante funciones Lambda, bases de conocimiento (RAG), Guardrails y conexión con clientes web.',
  },
  {
    rank: 8,
    num: '08',
    title: 'AWS MLOps Demonstrated',
    url: 'https://skillbuilder.aws/learn/JWNE2TPE6J/aws-mlops-demonstrated/FV55WQPV8G',
    difficulty: 'Alta',
    difficultyTier: 'high',
    duration: '140 min',
    services: [
      'Amazon SageMaker (JumpStart, Studio, Endpoints, Training/Processing Jobs, Model Registry)',
      'Amazon CloudWatch',
    ],
    objectives:
      'Despliegue de modelos fundacionales, depuración de contenedores de inferencia personalizados, batch transform, autoscaling, detección de drift/observabilidad y pipelines de ajuste fino (fine-tuning).',
  },
  {
    rank: 9,
    num: '09',
    title: 'AWS Securing Agent Identities Demonstrated',
    url: 'https://skillbuilder.aws/learn/Z8M87YZWXB/aws-securing-agent-identities-demonstrated/9ZRC3U51YT',
    difficulty: 'Alta',
    difficultyTier: 'high',
    duration: '135 min',
    services: [
      'Amazon Bedrock AgentCore',
      'Amazon Cognito',
      'AWS IAM',
      'AWS CloudTrail',
      'Amazon CloudWatch',
      'AWS Systems Manager',
    ],
    objectives:
      'Identidades de carga de trabajo (workload identities) para agentes self-hosted, control de acceso basado en atributos (ABAC), autorización JWT con scopes, diferenciación entre firmas SigV4 vs. JWT y auditoría de tokens.',
  },
  {
    rank: 10,
    num: '10',
    title: 'AWS Databases for Agentic AI Demonstrated',
    url: SKILL_BUILDER_MICROCREDENTIALS_URL,
    difficulty: 'Alta',
    difficultyTier: 'high',
    duration: '140 min',
    services: [
      'Amazon Aurora PostgreSQL (pgvector)',
      'Amazon DynamoDB',
      'Amazon Bedrock Knowledge Bases',
      'MCP Servers',
      'AWS Lambda',
      'AWS Secrets Manager',
    ],
    objectives:
      'Memoria a corto y largo plazo para agentes de IA, búsqueda vectorial con extensión pgvector, configuración de servidores MCP (Model Context Protocol) para depuración y optimización de consultas SQL/NoSQL.',
  },
];

export const MICROCREDENTIALS_RULES = [
  {
    num: '01',
    title: 'Pruebas 100% Prácticas (Troubleshooting en Vivo)',
    bullets: [
      'No existen preguntas de opción múltiple.',
      'Accedes a una consola real de AWS con una infraestructura predesplegada que presenta fallos o requisitos incompletos que debes resolver sin pistas.',
    ],
  },
  {
    num: '02',
    title: 'Gestión Estricta del Tiempo',
    bullets: [
      'El temporizador no se puede pausar ni reiniciar.',
      'Si la sesión se interrumpe o el tiempo expira antes de completar los objetivos, la prueba finalizará con el progreso acumulado.',
    ],
  },
  {
    num: '03',
    title: 'Período de Enfriamiento (Cooldown)',
    bullets: [
      'En caso de no aprobar, AWS aplica una restricción de 25 días calendario antes de permitir un nuevo intento en la misma microcredencial.',
    ],
  },
  {
    num: '04',
    title: 'Validación Progresiva por Objetivo',
    bullets: [
      'Cada evaluación se compone de 6 a 7 objetivos.',
      'Cada objetivo incluye un botón Validate / Check que analiza la infraestructura en tiempo real. Valida cada paso inmediatamente al terminarlo.',
    ],
  },
  {
    num: '05',
    title: 'Entrenamiento Previo Gratuito',
    bullets: [
      'AWS ofrece el recurso Microcredential Preview Experience en Skill Builder.',
      'Te permite familiarizarte con la interfaz de laboratorio y los motores de evaluación sin consumir intentos oficiales.',
    ],
  },
];

export const MICROCREDENTIALS_TIPS = [
  {
    id: 'iam-logs',
    title: 'Análisis Inicial de Registros e IAM',
    description:
      'El mayor porcentaje de fallos en las arquitecturas proviene de permisos insuficientes en AWS IAM (recursos mal direccionados o acciones bloqueadas), variables de entorno incorrectas o errores visibles en Amazon CloudWatch Logs.',
    tag: 'TROUBLESHOOTING #1',
    accent: BUILDER.BLUE,
  },
  {
    id: 'provisioning',
    title: 'Gestión de Tiempos de Aprovisionamiento',
    description:
      'Servicios como Amazon SageMaker o Amazon Aurora pueden tomar entre 8 y 15 minutos para desplegar recursos o ejecutar trabajos. Inicia estos procesos pesados al comienzo para avanzar con otros objetivos mientras aprovisionan.',
    tag: 'GESTIÓN DE TIEMPO',
    accent: BUILDER.ORANGE,
  },
  {
    id: 'quicksight',
    title: 'Uso Correcto de Amazon QuickSight',
    description:
      'En la evaluación de Data Visualization, crea los campos calculados directamente dentro de los Datasets y no únicamente en la capa visual de los análisis, ya que la validación automática suele evaluar el modelo de datos subyacente.',
    tag: 'TIP CLAVE · DATA VIZ',
    accent: BUILDER.PURPLE,
  },
  {
    id: 'credly',
    title: 'Valor Profesional e Insignia en Credly',
    description:
      'Al aprobar cada evaluación obtienes una insignia digital verificable en Credly. A diferencia de las certificaciones teóricas, estas insignias respaldan tu capacidad real de resolver problemas en entornos productivos.',
    tag: 'IMPACTO PROFESIONAL',
    accent: BUILDER.GREEN,
  },
];
