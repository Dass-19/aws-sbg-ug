import React, { useMemo } from 'react';
import { useLocation } from 'react-router-dom';
import { AWS_ICONS } from '@/data/awsIconsData';

const ICONS_BY_ID = Object.fromEntries(AWS_ICONS.map((icon) => [icon.id, icon]));

// Vibrant yet subtle AWS branding colors matching our theme
const AWS_PALETTE = ['#ff9900', '#ad5cff', '#42b4ff', '#00e582', '#ef4444'];

// Predefined available service icon pool for variety (all 29 icons active)
const SERVICE_POOL = [
  'lambda', 's3', 'ec2', 'dynamodb', 'apigateway', 'cloudwatch',
  'sqs', 'rds', 'amplify', 'route53', 'cognito', 'ecs', 'redshift',
  'cloudfront', 'eventbridge', 'stepfunctions', 'kinesis', 'appsync',
  'waf', 'athena', 'glue', 'documentdb', 'secretsmanager',
  'iam', 'eks', 'fargate', 'elb', 'organizations', 'aws'
];

/**
 * 12 defined streams divided between 3 movement archetypes:
 * - 4 DIAGONAL (subiendo en diagonal)
 * - 4 VERTICAL (subiendo recto)
 * - 4 HORIZONTAL (cruzando suavemente de izquierda a derecha)
 *
 * Cada grupo tiene posiciones base separadas considerablemente para que nunca se amontonen.
 */
const STREAM_DEFINITIONS = [
  // --- GRUPO 1: DIAGONAL (4 streams bien distanciados) ---
  {
    type: 'diagonal',
    left: 8,
    top: 0,
    progress: 0.22, // ~78vh (zona inferior izquierda)
    driftX: 14,
    wide: false,
  },
  {
    type: 'diagonal',
    left: 36,
    top: 0,
    progress: 0.58, // ~38vh (zona media centro)
    driftX: 12,
    wide: true,
  },
  {
    type: 'diagonal',
    left: 64,
    top: 0,
    progress: 0.32, // ~66vh (zona media derecha)
    driftX: 13,
    wide: false,
  },
  {
    type: 'diagonal',
    left: 84,
    top: 0,
    progress: 0.72, // ~18vh (zona superior derecha)
    driftX: 8,
    wide: true,
  },

  // --- GRUPO 2: VERTICAL (4 streams bien distanciados) ---
  {
    type: 'vertical',
    left: 20,
    top: 0,
    progress: 0.65, // ~28vh (zona superior izquierda)
    driftX: 0,
    wide: false,
  },
  {
    type: 'vertical',
    left: 48,
    top: 0,
    progress: 0.25, // ~75vh (zona inferior centro)
    driftX: 0,
    wide: true,
  },
  {
    type: 'vertical',
    left: 74,
    top: 0,
    progress: 0.52, // ~45vh (zona centro derecha)
    driftX: 0,
    wide: false,
  },
  {
    type: 'vertical',
    left: 92,
    top: 0,
    progress: 0.30, // ~70vh (zona inferior derecha)
    driftX: 0,
    wide: true,
  },

  // --- GRUPO 3: HORIZONTAL (4 streams cruzando en alturas separadas) ---
  {
    type: 'horizontal',
    left: 0,
    top: 14, // franja superior (14vh)
    progress: 0.40, // ~42vw a lo ancho
    driftX: 0,
    wide: false,
  },
  {
    type: 'horizontal',
    left: 0,
    top: 38, // franja media alta (38vh)
    progress: 0.72, // ~78vw a lo ancho
    driftX: 0,
    wide: true,
  },
  {
    type: 'horizontal',
    left: 0,
    top: 62, // franja media baja (62vh)
    progress: 0.25, // ~24vw a lo ancho
    driftX: 0,
    wide: false,
  },
  {
    type: 'horizontal',
    left: 0,
    top: 84, // franja inferior (84vh)
    progress: 0.58, // ~62vw a lo ancho
    driftX: 0,
    wide: true,
  },
];

function generateRandomizedStreams() {
  const shuffledServices = [...SERVICE_POOL].sort(() => Math.random() - 0.5);

  return STREAM_DEFINITIONS.map((def, index) => {
    const serviceId = shuffledServices[index % shuffledServices.length];
    const color = AWS_PALETTE[index % AWS_PALETTE.length];

    // Varied icon sizes (44px - 54px)
    const size = Math.floor(44 + Math.random() * 10);

    // Duración entre 34s y 46s para movimiento calmo y no intrusivo
    const dur = Math.floor(36 + Math.random() * 10);

    // Micro-jitter en el progreso inicial para que cada carga sea única pero mantenga separación
    const jitter = (Math.random() - 0.5) * 0.08;
    const progress = Math.max(0.18, Math.min(0.82, def.progress + jitter));
    const delay = -(progress * dur).toFixed(2);

    // Rotación orgánica sutil (-12° a +14°)
    const rot = Math.floor(-10 + Math.random() * 22);

    // Opacidad sutil (0.055 a 0.075) para no competir con el contenido
    const opacity = (0.055 + Math.random() * 0.02).toFixed(3);

    return {
      id: serviceId,
      type: def.type,
      left: def.left,
      top: def.top,
      size,
      color,
      opacity: Number(opacity),
      dur,
      delay: Number(delay),
      driftX: def.driftX,
      rot,
      wide: def.wide,
    };
  });
}

export default function FloatingAwsIcons() {
  const location = useLocation();

  const streams = useMemo(() => {
    return generateRandomizedStreams();
  }, [location.pathname]);

  return (
    <div aria-hidden="true" className="fixed inset-0 -z-10 overflow-hidden pointer-events-none">
      {streams.map(({ id, type, left, top, size, color, opacity, dur, delay, driftX, rot, wide }, index) => {
        const icon = ICONS_BY_ID[id];
        if (!icon) return null;

        const animationClass =
          type === 'diagonal'
            ? 'aws-float-diagonal'
            : type === 'vertical'
            ? 'aws-float-vertical'
            : 'aws-float-horizontal';

        return (
          <svg
            key={`${id}-${index}-${location.pathname}`}
            viewBox={icon.viewBox}
            width={size}
            height={size}
            fill="currentColor"
            focusable="false"
            className={`${animationClass} absolute ${wide ? 'hidden md:block' : ''}`}
            style={{
              left: `${left}%`,
              top: type === 'horizontal' ? `${top}%` : '0px',
              color,
              '--icon-opacity': opacity,
              '--float-dur': `${dur}s`,
              '--float-delay': `${delay}s`,
              '--drift-x': `${driftX}vw`,
              '--rot': `${rot}deg`,
            }}
          >
            <title>{icon.name}</title>
            <path d={icon.path} />
          </svg>
        );
      })}
    </div>
  );
}
