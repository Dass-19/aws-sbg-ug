import React from 'react';
import { useNavigate } from 'react-router-dom';
import { CommunityHero } from '@components/sections/CommunityHero';
import { EcosystemCard } from '@components/ui';
import { ECOSYSTEM_MODULES } from '@/data/ecosystemData';
import { useInView } from '@/hooks/useInView';

export default function HomePage() {
  const navigate = useNavigate();
  const { ref: sectionRef, isInView } = useInView({
    threshold: 0.1,
    rootMargin: '0px 0px -40px 0px',
  });

  return (
    <div>
      {/* Hero Section */}
      <CommunityHero onExploreBenefits={() => navigate('/rewards')} />

      {/* Quick Navigation / Spotlight Grid */}
      <section
        ref={sectionRef}
        className="py-12 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto"
      >
        <div
          className={`flex items-center justify-between mb-8 pb-4 border-b border-slate-200 transition-all duration-700 ease-out ${
            isInView ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
          }`}
        >
          <div>
            <p className="font-mono text-[11px] sm:text-xs tracking-tight mb-2">
              <span className="text-slate-400 mr-2">bash</span>
              <span className="text-slate-600">$ ls ~/portal-cloud-ug</span>
            </p>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
              Ecosistema de la Comunidad
            </h2>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {ECOSYSTEM_MODULES.map((module, index) => (
            <EcosystemCard
              key={module.id}
              to={module.to}
              title={module.title}
              description={module.description}
              actionText={module.actionText}
              icon={module.icon}
              variant={module.variant}
              isVisible={isInView}
              delay={index * 190}
            />
          ))}
        </div>
      </section>
    </div>
  );
}
