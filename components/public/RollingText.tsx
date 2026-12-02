'use client';

import { useRef } from 'react';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';

interface RollingTextProps {
  label: string;
  className?: string;
}

export function RollingText({ label, className = '' }: RollingTextProps) {
  const containerRef = useRef<HTMLSpanElement>(null);

  const { contextSafe } = useGSAP({ scope: containerRef });

  const handleMouseEnter = contextSafe(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    gsap.to('.rolling-track', {
      yPercent: -100,
      duration: 0.35,
      ease: 'power3.out',
      overwrite: 'auto',
    });
  });

  const handleMouseLeave = contextSafe(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    gsap.to('.rolling-track', {
      yPercent: 0,
      duration: 0.35,
      ease: 'power3.out',
      overwrite: 'auto',
    });
  });

  return (
    <span
      ref={containerRef}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      className={`relative inline-grid overflow-hidden leading-[1.15] align-bottom ${className}`}
    >
      <span className="rolling-track block will-change-transform">
        {label}
      </span>
      <span
        aria-hidden="true"
        className="rolling-track absolute inset-x-0 top-full block will-change-transform"
      >
        {label}
      </span>
    </span>
  );
}
