import React from 'react';

export default function AwsBannerIcon({ className = 'w-auto h-12', ...props }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 2000 660"
      className={className}
      aria-hidden="true"
      {...props}
    >
      <rect x="0" y="0" width="660" height="660" fill="#161d26" />
      <g transform="translate(186, 186)" fill="#42b4ff">
        <rect x="64" y="0" width="32" height="32" />
        <rect x="128" y="0" width="32" height="32" />
        <rect x="192" y="0" width="32" height="32" />
        <rect x="64" y="32" width="160" height="32" />
        <rect x="32" y="64" width="32" height="160" />
        <rect x="0" y="64" width="32" height="32" />
        <rect x="0" y="128" width="32" height="32" />
        <rect x="0" y="192" width="32" height="32" />
        <rect x="224" y="64" width="32" height="160" />
        <rect x="256" y="64" width="32" height="32" />
        <rect x="256" y="128" width="32" height="32" />
        <rect x="256" y="192" width="32" height="32" />
        <rect x="64" y="224" width="160" height="32" />
        <rect x="64" y="256" width="32" height="32" />
        <rect x="128" y="256" width="32" height="32" />
        <rect x="192" y="256" width="32" height="32" />
      </g>
      <rect x="660" y="0" width="1340" height="330" fill="#ffffff" />
      <text
        x="1330"
        y="190"
        textAnchor="middle"
        fontSize="72"
        letterSpacing="2"
        fontFamily="monospace"
        fontWeight="bold"
        fill="#0F47AD"
      >
        AWS Student Builder Group
      </text>
      <rect x="660" y="330" width="1340" height="330" fill="#0F47AD" />
      <text
        x="1330"
        y="520"
        textAnchor="middle"
        fontSize="72"
        letterSpacing="2"
        fontFamily="monospace"
        fontWeight="bold"
        fill="#ffffff"
      >
        at Universidad de Guayaquil
      </text>
    </svg>
  );
}
