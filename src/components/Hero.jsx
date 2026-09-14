import React from 'react';
import { ArrowDown } from 'lucide-react';
import { HERO_CONTENT, HERO_PERKS } from '../data/heroData';
import PerkHighlightCard from './PerkHighlightCard';

export default function Hero() {
  return (
    <section className="relative pt-14 pb-6 md:pt-16 md:pb-8 overflow-hidden">
      {/* Background radial glows */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[350px] bg-cyan-500/15 blur-[120px] rounded-full pointer-events-none -z-10" />
      <div className="absolute top-1/3 right-10 w-[350px] h-[300px] bg-blue-600/10 blur-[100px] rounded-full pointer-events-none -z-10" />
      <div className="absolute top-2/3 left-10 w-[350px] h-[300px] bg-amber-500/10 blur-[100px] rounded-full pointer-events-none -z-10" />

      {/* Full-Width Horizontal Banner Section with High-Res Community SVG */}
      <div className="relative w-full min-h-[500px] sm:min-h-[540px] md:min-h-[580px] flex flex-col justify-between pt-12 pb-8 px-4 sm:pt-16 sm:pb-10 md:pt-20 md:pb-12 sm:px-6 lg:px-8 overflow-hidden group">
        
        {/* Background Community SVG Banner */}
        <div className="absolute inset-0 z-0 pointer-events-none overflow-hidden">
          <img
            src="/images/community_banner.svg"
            alt="Comunidad AWS Student Builder Group en Universidad de Guayaquil - AWS Community Day Ecuador"
            className="w-full h-full object-cover object-top opacity-90 sm:opacity-95 filter saturate-[1.18] contrast-[1.06]"
          />
          
          {/* Edge fades integrating seamlessly with page background */}
          <div className="absolute top-0 left-0 right-0 h-16 bg-gradient-to-b from-brand-page to-transparent" />
          <div className="absolute bottom-0 left-0 right-0 h-28 bg-gradient-to-t from-brand-page via-brand-page/80 to-transparent" />
          <div className="absolute inset-y-0 left-0 w-8 sm:w-20 bg-gradient-to-r from-brand-page to-transparent" />
          <div className="absolute inset-y-0 right-0 w-8 sm:w-20 bg-gradient-to-l from-brand-page to-transparent" />
        </div>

        {/* Main Content */}
        <div className="relative z-10 text-center max-w-3xl mx-auto px-4 w-full flex flex-col justify-between flex-grow">
          {/* Header block with ambient blur */}
          <div className="relative max-w-3xl mx-auto">
            <div className="hero-halo" />
            
            {/* Main Headline */}
            <h1 className="hero-title">
              Te ayudamos a desbloquear cursos <span className="bg-clip-text text-transparent bg-gradient-to-r from-cyan-400 via-sky-300 to-blue-400">Premium</span>, créditos y <span className="bg-clip-text text-transparent bg-gradient-to-r from-amber-400 to-orange-500">Vouchers</span> de AWS
            </h1>

            {/* Subheading positioned further down */}
            <p className="hero-subtitle">
              Como comunidad de la <strong className="text-white font-semibold">Universidad de Guayaquil</strong>, te guiamos para que verifiques tu estatus en <strong className="text-cyan-400 font-semibold">AWS Builder Center</strong> y aproveches estos beneficios oficiales: domina Cloud Computing, Inteligencia Artificial y certifícate gratis con nosotros.
            </p>
          </div>

          {/* CTA Group: Single button to explore benefits */}
          <div className="flex items-center justify-center mt-8 sm:mt-12 md:mt-14">
            <a href={HERO_CONTENT.ctaHref} className="btn-gradient-cyan">
              <span>{HERO_CONTENT.ctaText}</span>
              <ArrowDown className="w-4 h-4" />
            </a>
          </div>

        </div>
      </div>

      {/* Quick Perks Highlights Bar with Badge on top */}
      <div id="beneficios" className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-4 sm:pt-6 text-center scroll-mt-20">
        {/* Status Badge positioned directly above the cards */}
        <div className="inline-flex items-center px-3.5 py-1 rounded-full bg-slate-900/90 border border-cyan-500/40 text-cyan-400 text-xs sm:text-sm font-medium shadow-lg shadow-cyan-950/50 mb-4">
          <span>{HERO_CONTENT.statusBadge}</span>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 text-left">
          {HERO_PERKS.map((perk) => (
            <PerkHighlightCard key={perk.id} perk={perk} />
          ))}
        </div>
      </div>
    </section>
  );
}
