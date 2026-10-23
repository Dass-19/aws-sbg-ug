import React from 'react';

export default function AwsChipIcon({ className = 'w-8 h-8', ...props }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 400 400"
      className={className}
      aria-hidden="true"
      {...props}
    >
      <rect width="400" height="400" rx="32" fill="#161d26" />
      <g transform="translate(56, 56)" fill="#42b4ff">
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
    </svg>
  );
}
