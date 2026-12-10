import React from 'react';
import { Link } from 'react-router-dom';
import PillarCard from './PillarCard';
import { COMMUNITY_INFO } from '@/data/communityData';
import { SECTION_IDENTITY } from '@/data/ecosystemData';
import { BUILDER, DarkPage, PageHero, LightZone } from '@/components/builder';
import { Target, Compass, ArrowRight } from 'lucide-react';
import { useInView } from '@/hooks/useInView';

// Identidad de la sección About (ADR-011): azul Builder + figura ring.
const { color: ABOUT_COLOR } = SECTION_IDENTITY.about;

// Aparición suave al entrar en pantalla; sin movimiento si el usuario lo reduce.
const reveal = (visible) =>
  `transition-all duration-700 ease-out motion-reduce:transition-none ${
    visible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6 motion-reduce:translate-y-0'
  }`;

/** Celda blanca de misión / visión con marcador de color e ícono negro. */
function StatementCell({ icon: Icon, title, text, color, delay, visible }) {
  return (
    <div style={{ transitionDelay: `${delay}ms` }} className={`bg-white p-6 sm:p-8 flex flex-col gap-4 ${reveal(visible)}`}>
      <div className="flex items-center gap-4">
        <span className="w-11 h-11 grid place-items-center shrink-0" style={{ backgroundColor: color }}>
          <Icon className="w-5 h-5 text-black" aria-hidden="true" />
        </span>
        <h3 className="font-mono font-normal text-xl text-black">{title}</h3>
      </div>
      <p className="text-sm text-black/65 leading-relaxed">{text}</p>
    </div>
  );
}

export default function AboutSection() {
  const { ref: cardsRef, isInView: cardsInView } = useInView({ threshold: 0.1 });
  const { ref: pillarsRef, isInView: pillarsInView } = useInView({ threshold: 0.1 });
  const { ref: bannerRef, isInView: bannerInView } = useInView({ threshold: 0.1 });

  return (
    <DarkPage>
      <section id="nosotros">
        {/* Banda negra: el hero sustituye al encabezado claro */}
        <PageHero
          code={{ lang: 'python', line: 'class ComunidadUG(AWSStudentBuilderGroup):' }}
          title="¿Quiénes Somos en AWS SBG UG?"
          subtitle="Construimos comunidad, compartimos conocimiento cloud e impulsamos a la próxima generación de ingenieros en la Universidad de Guayaquil."
          identity={SECTION_IDENTITY.about}
        >
          <div className="flex flex-wrap items-center gap-2.5">
            <Link
              to="/aws/events"
              className="inline-flex items-center gap-2 px-4 py-2 bg-black text-white hover:bg-neutral-800 font-mono text-xs sm:text-sm transition-colors"
            >
              <span>Ver Eventos</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
            <Link
              to="/aws/legacy"
              className="inline-flex items-center gap-2 px-4 py-2 bg-white/80 text-black border border-black/20 hover:bg-black hover:text-white hover:border-black font-mono text-xs sm:text-sm transition-colors"
            >
              <span>Legado</span>
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </Link>
            <Link
              to="/rewards"
              className="inline-flex items-center gap-2 px-4 py-2 bg-white/80 text-black border border-black/20 hover:bg-black hover:text-white hover:border-black font-mono text-xs sm:text-sm transition-colors"
            >
              <span>Student Rewards</span>
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </Link>
          </div>
        </PageHero>

        {/* Zona clara de lectura */}
        <LightZone className="text-black pt-12">
      {/* Misión y visión: dos celdas separadas por línea de 1px */}
      <div ref={cardsRef} className="grid grid-cols-1 md:grid-cols-2 gap-px bg-black/15 border-y border-black/15">
        <StatementCell icon={Target} title="Nuestra Misión" text={COMMUNITY_INFO.mission} color={BUILDER.PURPLE} delay={100} visible={cardsInView} />
        <StatementCell icon={Compass} title="Nuestra Visión" text={COMMUNITY_INFO.vision} color={ABOUT_COLOR} delay={250} visible={cardsInView} />
      </div>

      {/* Los 4 pilares */}
      <div ref={pillarsRef}>
        <div className={`px-6 sm:px-10 pt-12 pb-6 ${reveal(pillarsInView)}`}>
          <p className="font-mono text-xs text-black/45">pillars.length === {COMMUNITY_INFO.pillars.length}</p>
          <h2 className="mt-2 font-mono font-normal text-2xl sm:text-3xl tracking-tight">Los 4 Pilares de Nuestra Comunidad</h2>
          <p className="mt-2 text-sm text-black/65">
            Bases sobre las cuales construimos cada taller, reto y sesión técnica en la FCMF.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-px bg-black/15 border-y border-black/15">
          {COMMUNITY_INFO.pillars.map((pillar, idx) => (
            <PillarCard key={pillar.id} pillar={pillar} index={idx} isVisible={pillarsInView} delay={idx * 120} />
          ))}
        </div>
      </div>

      {/* Enlace al Core Team */}
      <div className="pt-12">
        <div
          ref={bannerRef}
          style={{ transitionDelay: '150ms' }}
          className={`bg-white border-y border-black/15 flex flex-col sm:flex-row sm:items-center justify-between gap-6 p-6 sm:p-8 ${reveal(bannerInView)}`}
        >
          <div className="flex items-start gap-4">
            <span className="mt-2 w-2.5 h-2.5 shrink-0" style={{ backgroundColor: SECTION_IDENTITY.team.color }} aria-hidden="true" />
            <div>
              <h2 className="font-mono font-normal text-lg sm:text-xl text-black">Conoce a los integrantes del Core Team</h2>
              <p className="text-sm text-black/65 mt-1 max-w-xl leading-relaxed">
                Estudiantes de la Universidad de Guayaquil que coordinan workshops, mentorías de certificación, contenidos y alianzas tech.
              </p>
            </div>
          </div>
          <Link
            to="/aws/team"
            className="group shrink-0 inline-flex items-center gap-2 px-5 py-3 bg-black text-white font-mono text-sm hover:bg-neutral-800 transition-colors w-fit"
          >
            <span>Ver Todo el Core Team</span>
            <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1 motion-reduce:transition-none" />
          </Link>
        </div>
      </div>

      <div className="h-14" />
        </LightZone>
      </section>
    </DarkPage>
  );
}
