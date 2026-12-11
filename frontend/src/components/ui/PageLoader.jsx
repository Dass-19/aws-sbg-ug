import React, { useState } from 'react';
import { PixelMark } from '@/components/builder';

const LOADING_MESSAGES = [
  'Buildeando...',
  'Desplegando...',
  'Claudeando...',
  'Gepeteando...',
  'Antigraviteando...',
  'Crafteando...',
  'Commiteando...',
  'Containerizando...',
  'Provisionando...',
  'Compilando...',
];

const pickRandomMessage = () =>
  LOADING_MESSAGES[Math.floor(Math.random() * LOADING_MESSAGES.length)];

export default function PageLoader({ fullscreen = false, fadingOut = false }) {
  const [message] = useState(pickRandomMessage);

  return (
    <div
      className={`${
        fullscreen
          ? `fixed inset-0 z-[100] transition-opacity duration-300 ${
              fadingOut ? 'opacity-0 pointer-events-none' : 'opacity-100'
            }`
          : 'flex-1 min-h-screen w-full animate-in fade-in duration-150'
      } bg-black text-white flex flex-col items-center justify-center px-6`}
      role="status"
      aria-live="polite"
    >
      <PixelMark size={72} />

      <div className="mt-7 w-44 sm:w-52 h-[2px] bg-white/15 overflow-hidden">
        <div
          className="h-full w-1/3 animate-loader-slide"
          style={{
            background:
              'linear-gradient(90deg, #FF6200 0%, #6EE750 25%, #0578FF 50%, #B052FF 75%, #FF4D8B 100%)',
          }}
        />
      </div>

      <span className="mt-4 text-xs sm:text-sm font-mono uppercase tracking-[0.22em] text-white/60">
        {message}
      </span>
    </div>
  );
}
