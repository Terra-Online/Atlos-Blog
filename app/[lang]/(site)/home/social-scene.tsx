'use client';

import type { ReactNode } from 'react';

export function SocialScene({ children }: { children: ReactNode }) {
  return (
    <section className="home-social" aria-labelledby="social-heading"
      onPointerMove={({ currentTarget, pointerType, clientX, clientY }) => {
        if (pointerType === 'touch') return;
        const rect = currentTarget.getBoundingClientRect();
        const x = (.5 - (clientX - rect.left) / rect.width) * 18;
        const y = (.5 - (clientY - rect.top) / rect.height) * 14;
        currentTarget.style.setProperty('--drift', `translate3d(${x}px, ${y}px, 0)`);
      }}
      onPointerLeave={event => event.currentTarget.style.removeProperty('--drift')}
      onPointerCancel={event => event.currentTarget.style.removeProperty('--drift')}>
      {children}
    </section>
  );
}
