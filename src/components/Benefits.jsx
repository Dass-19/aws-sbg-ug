import React from 'react';
import { GraduationCap, CreditCard, Award, Check, Sparkles, Flame, ShieldAlert } from 'lucide-react';

export default function Benefits() {
  const perks = [
    {
      id: 'skillbuilder',
      title: '12 Meses de AWS Skill Builder Premium',
      badge: 'Recompensa de Bienvenida · Verificación + Perfil',
      icon: GraduationCap,
      accentColor: 'from-cyan-500 to-blue-600',
      borderGlow: 'hover:border-cyan-400/60 shadow-cyan-500/10',
      iconBg: 'bg-cyan-500/10 text-cyan-400 border-cyan-500/30',
      description: 'Te explicamos cómo: valida tu condición de estudiante con SheerID, sube tu foto y completa el "About" de tu perfil para recibir acceso inmediato por todo un año sin pagar nada.',
      features: [
        'Accedes a +900 cursos digitales actualizados bajo demanda.',
        'Practicas en Builder Labs con consola real de AWS (sandbox).',
        'Aprendes arquitectura jugando en AWS Cloud Quest (RPG 3D).',
        'Te preparas con el material oficial para exámenes de certificación.',
        'Participas en desafíos prácticos y gamificados de cloud.',
      ],
      tag: 'Valor oficial: $449 USD / año',
    },
    {
      id: 'credits',
      title: 'Hasta $30 USD en Créditos de AWS',
      badge: 'Metas de 7 y 14 Badges de Comunidad',
      icon: CreditCard,
      accentColor: 'from-amber-400 to-orange-500',
      borderGlow: 'hover:border-amber-400/60 shadow-amber-500/10',
      iconBg: 'bg-amber-500/10 text-amber-400 border-amber-500/30',
      description: 'Queremos que experimentes en la nube real: gana badges publicando artículos, comentando y aportando en Builder Center para recibir saldo directo:',
      features: [
        'A los 7 Badges: Te acreditan tus primeros $10 USD en créditos.',
        'A los 14 Badges: Te suman $20 USD adicionales en saldo AWS.',
        'Acumulas $30 USD directos en tu cuenta para tus proyectos.',
        'Levantas tus servidores EC2, bases RDS, modelos en Bedrock y SageMaker.',
      ],
      tag: '$10 (7 badges) + $20 (14 badges)',
    },
    {
      id: 'voucher',
      title: 'Voucher Certificación AWS Foundational',
      badge: 'Meta de 21 Badges · Master Builder',
      icon: Award,
      accentColor: 'from-orange-500 to-red-500',
      borderGlow: 'hover:border-orange-400/60 shadow-orange-500/10',
      iconBg: 'bg-orange-500/10 text-orange-400 border-orange-500/30',
      description: 'Nuestra meta es que te certifiques: alcanza los 21 badges en la comunidad y AWS te otorga un cupón con 100% de descuento para rendir tu examen oficial sin costo.',
      features: [
        'Lo desbloqueas al alcanzar los 21 Badges en la comunidad.',
        'Te sirve para rendir el AWS Certified Cloud Practitioner (CLF-C02).',
        'Rindes tu examen oficial con validez internacional en Pearson VUE.',
        'Te ahorras los $100 USD completos que cuesta el examen.',
        'Sumas a tu CV tu insignia digital verificable en LinkedIn y Credly.',
      ],
      tag: 'Valor oficial: $100 USD (100% Gratis)',
    },
  ];

  return (
    <section id="beneficios" className="py-14 sm:py-20 bg-gradient-to-b from-[#070b14] via-[#0d1629] to-[#040711] relative overflow-hidden">
      {/* Subtle ambient accent glow */}
      <div className="absolute top-1/2 right-10 -translate-y-1/2 w-[450px] h-[300px] bg-cyan-500/[0.04] blur-3xl rounded-full pointer-events-none -z-10" />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-10 sm:mb-12">
          <h2 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
            ¿Qué recompensas te ayudamos a desbloquear?
          </h2>
          <p className="mt-3 text-sm sm:text-base text-slate-300">
            Desde el grupo organizamos esta guía para que no te pierdas ningún beneficio. A medida que actives tu perfil y sumes badges en <span className="text-cyan-400 font-medium">AWS Builder Center</span>, vas a conseguir estos 3 grandes premios:
          </p>
        </div>

        {/* Benefits Cards Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {perks.map((perk) => {
            const Icon = perk.icon;
            return (
              <div
                key={perk.id}
                className={`relative rounded-2xl bg-[#10192d] border border-slate-700/70 p-6 flex flex-col justify-between transition-all duration-300 hover:-translate-y-1.5 shadow-xl ${perk.borderGlow} group`}
              >
                {/* Accent top gradient line */}
                <div
                  className={`absolute top-0 left-0 right-0 h-1.5 rounded-t-2xl bg-gradient-to-r ${perk.accentColor}`}
                />

                <div>
                  {/* Icon & Title */}
                  <div className="flex items-center gap-3 mb-3.5">
                    <div className={`p-2 rounded-xl border ${perk.iconBg} shadow-sm group-hover:scale-110 transition-transform shrink-0`}>
                      <Icon className="w-5 h-5" />
                    </div>
                    <h3 className="text-base sm:text-lg font-bold text-white leading-snug">
                      {perk.title}
                    </h3>
                  </div>

                  {/* Description */}
                  <p className="text-xs sm:text-sm text-slate-300 leading-relaxed mb-4">
                    {perk.description}
                  </p>

                  {/* Features checklist */}
                  <div className="space-y-2 pt-2 border-t border-slate-800/80">
                    <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
                      Incluye:
                    </p>
                    {perk.features.map((feature, idx) => (
                      <div key={idx} className="flex items-start gap-2 text-xs text-slate-300">
                        <Check className="w-3.5 h-3.5 text-cyan-400 shrink-0 mt-0.5" />
                        <span>{feature}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Bottom CTA to verify */}
                <div className="mt-6 pt-3">
                  <a
                    href="https://builder.aws.com/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl text-xs sm:text-sm font-semibold text-slate-200 bg-slate-800/80 hover:bg-slate-700 hover:text-white border border-slate-700 transition-colors"
                  >
                    <span>Te mostramos cómo verificar</span>
                    <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                  </a>
                </div>
              </div>
            );
          })}
        </div>

      </div>
    </section>
  );
}
