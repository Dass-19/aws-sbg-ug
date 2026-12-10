import React, { useMemo } from 'react';
import { useLocation } from 'react-router-dom';
import { AWS_ICONS } from '@/data/awsIconsData';
import { COLORS } from '@constants';

const ICONS_BY_ID = Object.fromEntries(AWS_ICONS.map((icon) => [icon.id, icon]));

// Vibrant yet subtle AWS branding colors matching our theme
const AWS_PALETTE = [COLORS.awsOrange, COLORS.violet, COLORS.sky, '#00e582', '#ef4444'];

// Predefined available service icon pool for variety (all 29 icons active)
const SERVICE_POOL = [
  'lambda', 's3', 'ec2', 'dynamodb', 'apigateway', 'cloudwatch',
  'sqs', 'rds', 'amplify', 'route53', 'cognito', 'ecs', 'redshift',
  'cloudfront', 'eventbridge', 'stepfunctions', 'kinesis', 'appsync',
  'waf', 'athena', 'glue', 'documentdb', 'secretsmanager',
  'iam', 'eks', 'fargate', 'elb', 'organizations', 'aws'
];

/**
 * 18 defined streams divided between 3 movement archetypes:
 * - 6 DIAGONAL (subiendo en diagonal)
 * - 6 VERTICAL (subiendo recto)
 * - 6 HORIZONTAL (cruzando suavemente de izquierda a derecha)
 *
 * Cada grupo tiene posiciones base separadas considerablemente para que nunca se amontonen.
 */
const STREAM_DEFINITIONS = [
  // --- GRUPO 1: DIAGONAL (6 streams bien distanciados) ---
  {
    type: 'diagonal',
    left: 6,
    top: 0,
    progress: 0.22,
    driftX: 14,
    wide: false,
  },
  {
    type: 'diagonal',
    left: 22,
    top: 0,
    progress: 0.74,
    driftX: 10,
    wide: true,
  },
  {
    type: 'diagonal',
    left: 38,
    top: 0,
    progress: 0.54,
    driftX: 12,
    wide: false,
  },
  {
    type: 'diagonal',
    left: 56,
    top: 0,
    progress: 0.28,
    driftX: 11,
    wide: true,
  },
  {
    type: 'diagonal',
    left: 72,
    top: 0,
    progress: 0.64,
    driftX: 10,
    wide: false,
  },
  {
    type: 'diagonal',
    left: 86,
    top: 0,
    progress: 0.36,
    driftX: 8,
    wide: true,
  },

  // --- GRUPO 2: VERTICAL (6 streams bien distanciados) ---
  {
    type: 'vertical',
    left: 14,
    top: 0,
    progress: 0.65,
    driftX: 0,
    wide: false,
  },
  {
    type: 'vertical',
    left: 30,
    top: 0,
    progress: 0.24,
    driftX: 0,
    wide: true,
  },
  {
    type: 'vertical',
    left: 46,
    top: 0,
    progress: 0.78,
    driftX: 0,
    wide: false,
  },
  {
    type: 'vertical',
    left: 62,
    top: 0,
    progress: 0.44,
    driftX: 0,
    wide: true,
  },
  {
    type: 'vertical',
    left: 78,
    top: 0,
    progress: 0.22,
    driftX: 0,
    wide: false,
  },
  {
    type: 'vertical',
    left: 93,
    top: 0,
    progress: 0.58,
    driftX: 0,
    wide: true,
  },

  // --- GRUPO 3: HORIZONTAL (6 streams cruzando en alturas separadas) ---
  {
    type: 'horizontal',
    left: 0,
    top: 10,
    progress: 0.35,
    driftX: 0,
    wide: false,
  },
  {
    type: 'horizontal',
    left: 0,
    top: 24,
    progress: 0.72,
    driftX: 0,
    wide: true,
  },
  {
    type: 'horizontal',
    left: 0,
    top: 40,
    progress: 0.22,
    driftX: 0,
    wide: false,
  },
  {
    type: 'horizontal',
    left: 0,
    top: 56,
    progress: 0.60,
    driftX: 0,
    wide: true,
  },
  {
    type: 'horizontal',
    left: 0,
    top: 72,
    progress: 0.32,
    driftX: 0,
    wide: false,
  },
  {
    type: 'horizontal',
    left: 0,
    top: 88,
    progress: 0.76,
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

    // Opacidad sutil (0.075 a 0.105) para notarse sin competir con el contenido
    const opacity = (0.075 + Math.random() * 0.03).toFixed(3);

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
