import React from 'react';
import { ExternalLink, UserCheck, ShieldCheck, UserCog, Award, Trophy, ArrowRight, Sparkles } from 'lucide-react';

export default function VerificationSteps() {
  const steps = [
    {
      step: '01',
      title: 'Inicia sesión con tu Builder ID',
      description: 'Entra a AWS Builder Center e inicia sesión con tu cuenta existente o crea tu AWS Builder ID con tu correo personal o institucional de la UG.',
      icon: UserCheck,
      actionText: 'Ir a Builder Center',
      actionUrl: 'https://builder.aws.com/',
    },
    {
      step: '02',
      title: 'Verifica que eres estudiante en SheerID',
      description: 'Completa la validación estudiantil con SheerID: selecciona "Universidad de Guayaquil" y escribe tus datos tal como figuran en tus registros académicos.',
      icon: ShieldCheck,
      tip: 'Consejo del grupo: casi siempre valida en minutos; si te pide documento, sube tu certificado de matrícula vigente o carnet.',
    },
    {
      step: '03',
      title: 'Completa tu perfil (Foto + About)',
      description: 'Sube tu foto y redacta tu sección "About" compartiendo qué te apasiona del cloud. ¡Al guardar, desbloqueas inmediatamente tu año completo de Skill Builder Premium ($449 USD de valor)!',
      icon: UserCog,
      tip: '¡Te aseguramos que al completar este paso recibes tu regalo de bienvenida!',
    },
    {
      step: '04',
      title: 'Participa y suma badges con nosotros',
      description: 'Publica tus aprendizajes, comenta en posts de otros builders y mantente activo. Como comunidad te apoyaremos interactuando para que sumes badges más rápido.',
      icon: Award,
    },
    {
      step: '05',
      title: 'Recibe tus créditos ($30) y tu Voucher ($100)',
      description: 'A los 7 badges recibes tus primeros $10 USD, a los 14 badges otros $20 USD ($30 USD en total), y a los 21 badges te otorgan tu voucher oficial del 100% para tu examen de certificación Foundational.',
      icon: Trophy,
    },
  ];

  return (
    <section id="paso-a-paso" className="py-14 sm:py-20 bg-gradient-to-b from-[#040711] via-[#03050c] to-[#0a1224] relative overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto mb-10">
          <h2 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
            Te guiamos paso a paso en tu verificación
          </h2>
          <p className="mt-3 text-sm sm:text-base text-slate-300">
            Es un proceso 100% gratuito. Desde el grupo te preparamos esta ruta de 5 pasos para que actives todos tus beneficios estudiantiles sin perderte en el camino.
          </p>
        </div>

        {/* Steps Timeline Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5 relative">
          {steps.map((item, idx) => {
            const Icon = item.icon;
            return (
              <div
                key={idx}
                className="relative bg-slate-900/70 border border-slate-800 rounded-2xl p-5 flex flex-col justify-between hover:border-cyan-500/50 hover:bg-slate-900 transition-all duration-300 group shadow-lg"
              >
                <div>
                  {/* Step number, Title, and Icon perfectly vertically centered */}
                  <div className="flex items-center justify-between gap-3 mb-3">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span className="text-base sm:text-lg font-black font-mono text-cyan-400 shrink-0 leading-none">
                        {item.step}
                      </span>
                      <h3 className="text-sm sm:text-base font-bold text-white leading-tight">
                        {item.title}
                      </h3>
                    </div>
                    <div className="w-8 h-8 rounded-xl bg-cyan-500/10 text-cyan-400 border border-cyan-500/20 shrink-0 flex items-center justify-center group-hover:scale-110 transition-transform">
                      <Icon className="w-4 h-4" />
                    </div>
                  </div>

                  {/* Description */}
                  <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                    {item.description}
                  </p>

                  {/* Optional Tip */}
                  {item.tip && (
                    <div className="mt-2.5 p-2 rounded-lg bg-cyan-950/40 border border-cyan-800/40 text-xs text-cyan-300 leading-relaxed flex items-center gap-2">
                      <Sparkles className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                      <span>{item.tip}</span>
                    </div>
                  )}
                </div>

                {/* Optional Action */}
                {item.actionText && (
                  <div className="mt-4 pt-3 border-t border-slate-800">
                    <a
                      href={item.actionUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 text-xs font-bold text-cyan-400 hover:text-cyan-300 group-hover:translate-x-1 transition-all"
                    >
                      <span>{item.actionText}</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </a>
                  </div>
                )}
              </div>
            );
          })}

          {/* Quick Info Card */}
          <div className="bg-gradient-to-br from-cyan-950/60 to-blue-950/60 border border-cyan-500/30 rounded-2xl p-5 flex flex-col justify-center items-center text-center shadow-lg">
            <div className="w-10 h-10 rounded-full bg-cyan-500/20 text-cyan-300 flex items-center justify-center mb-2.5">
              <ExternalLink className="w-5 h-5" />
            </div>
            <h3 className="text-base font-bold text-white mb-1.5">
              ¿Te ayudamos a dar el primer paso?
            </h3>
            <p className="text-xs text-slate-300 mb-3 max-w-xs">
              El proceso toma entre 2 y 5 minutos. Si tienes cualquier duda, cuentas con el apoyo del grupo.
            </p>
            <a
              href="https://builder.aws.com/"
              target="_blank"
              rel="noopener noreferrer"
              className="px-4 py-2 bg-cyan-400 hover:bg-cyan-300 text-slate-950 font-bold text-xs rounded-xl shadow-md transition-all active:scale-95"
            >
              Comenzar Verificación Ahora
            </a>
          </div>
        </div>

      </div>
    </section>
  );
}
