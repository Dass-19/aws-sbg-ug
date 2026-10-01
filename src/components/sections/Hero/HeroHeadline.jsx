import React from 'react';

export default function HeroHeadline() {
  return (
    <div className="relative max-w-3xl mx-auto">
      {/* Ambient Halo */}
      <div className="hero-halo" />

      {/* Main Headline */}
      <h1 className="hero-title">
        Te ayudamos a desbloquear cursos{' '}
        <span className="bg-clip-text text-transparent bg-gradient-to-r from-[#42b4ff] via-[#60c3ff] to-[#38bdf8]">
          Premium
        </span>
        , créditos y{' '}
        <span className="bg-clip-text text-transparent bg-gradient-to-r from-amber-400 to-orange-400">
          Vouchers
        </span>{' '}
        de AWS
      </h1>

      {/* Subheading */}
      <p className="hero-subtitle">
        Como comunidad de la <strong className="text-white font-semibold">Universidad de Guayaquil</strong>, te guiamos para que verifiques tu estatus en{' '}
        <strong className="text-[#42b4ff] font-semibold">AWS Builder Center</strong> y aproveches de los mejores beneficios como estudiante.
      </p>
    </div>
  );
}
