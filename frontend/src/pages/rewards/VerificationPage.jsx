import React from 'react';
import { VerificationSteps, PostVerificationSteps } from '@components/sections/VerificationSteps';

export default function VerificationPage() {
  return (
    <div className="animate-in fade-in duration-200 py-6">
      <VerificationSteps />
      <PostVerificationSteps />
    </div>
  );
}
