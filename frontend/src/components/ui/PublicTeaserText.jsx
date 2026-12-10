import React from 'react';
import { Flame } from 'lucide-react';

/**
 * Renders the public teaser replacing the fire emoji with the Lucide Flame icon.
 */
export default function PublicTeaserText({ text }) {
  if (!text) return null;
  const parts = text.split('🔥');
  if (parts.length === 1) return <>{text}</>;

  return (
    <>
      {parts.map((part, idx) => (
        <React.Fragment key={idx}>
          {part}
          {idx < parts.length - 1 && (
            <Flame
              className="inline-block w-4 h-4 text-aws-orange mx-1 -mt-0.5 align-text-bottom"
              aria-hidden="true"
            />
          )}
        </React.Fragment>
      ))}
    </>
  );
}
