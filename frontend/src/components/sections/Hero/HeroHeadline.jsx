import React from 'react';

export default function HeroHeadline() {
  return (
    <div className="relative max-w-3xl mx-auto">
      {/* Ambient Halo */}
      <div className="hero-halo" />

      {/* Main Headline */}
      <h1 className="hero-title">
        Te ayudamos a desbloquear cursos{' '}
        <span className="text-[#42b4ff]">
          Premium
        </span>
        , créditos y{' '}
        Vouchers{' '}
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
