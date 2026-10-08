import React from 'react';
import { AWS_ICONS } from '@/data/awsIconsData';

// Hand-picked layout (deterministic). top/left in %, size in px.
// `wide: true` = only shown from md up, so small screens get half the icons.
const LAYOUT = [
  { id: 'lambda',     top: 24, left: 90, size: 72, color: '#42b4ff', opacity: 0.08, dur: 18, delay: 0 },
  { id: 's3',         top: 22, left: 30, size: 56, color: '#94a3b8', opacity: 0.08, dur: 22, delay: -6,  wide: true },
  { id: 'ec2',        top: 38, left: 88, size: 48, color: '#ff9900', opacity: 0.07, dur: 16, delay: -3 },
  { id: 'dynamodb',   top: 55, left: 12, size: 64, color: '#42b4ff', opacity: 0.07, dur: 20, delay: -10 },
  { id: 'apigateway', top: 70, left: 62, size: 80, color: '#94a3b8', opacity: 0.07, dur: 24, delay: -14, wide: true },
  { id: 'cloudwatch', top: 85, left: 85, size: 52, color: '#00e582', opacity: 0.06, dur: 19, delay: -8 },
  { id: 'sqs',        top: 28, left: 50, size: 44, color: '#94a3b8', opacity: 0.08, dur: 15, delay: -4,  wide: true },
  { id: 'iam',        top: 88, left: 28, size: 50, color: '#ad5cff', opacity: 0.07, dur: 21, delay: -12 },
  { id: 'rds',        top: 46, left: 48, size: 90, color: '#42b4ff', opacity: 0.06, dur: 23, delay: -2,  wide: true },
  { id: 'eks',        top: 64, left: 34, size: 40, color: '#94a3b8', opacity: 0.08, dur: 17, delay: -9,  wide: true },
];

const ICONS_BY_ID = Object.fromEntries(AWS_ICONS.map((icon) => [icon.id, icon]));

export default function FloatingAwsIcons() {
  return (
    <div aria-hidden="true" className="fixed inset-0 -z-10 overflow-hidden pointer-events-none">
      {LAYOUT.map(({ id, top, left, size, color, opacity, dur, delay, wide }) => {
        const icon = ICONS_BY_ID[id];
        return (
          <svg
            key={id}
            viewBox={icon.viewBox}
            width={size}
            height={size}
            fill="currentColor"
            focusable="false"
            className={`aws-float absolute ${wide ? 'hidden md:block' : ''}`}
            style={{ top: `${top}%`, left: `${left}%`, color, opacity, '--float-dur': `${dur}s`, '--float-delay': `${delay}s` }}
          >
            <path d={icon.path} />
          </svg>
        );
      })}
    </div>
  );
}
