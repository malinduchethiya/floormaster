'use client';

import { useState } from 'react';
import { Building2 } from 'lucide-react';
import { isSafeImageUrl } from '@/lib/validation';

interface SafeImageProps {
  src: string;
  alt: string;
  className?: string;
  fallbackTitle?: string;
}

export function SafeImage({ src, alt, className = '', fallbackTitle }: SafeImageProps) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const safe = isSafeImageUrl(src);
  const isBroken = !safe || failedSrc === src;

  if (isBroken) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`flex flex-col items-center justify-center bg-zinc-100 text-zinc-500 p-6 text-center ${className}`}
      >
        <Building2 className="w-7 h-7 stroke-[1.5] text-zinc-400" aria-hidden="true" />
        <span className="mt-2 text-xs font-medium text-zinc-600 max-w-[220px] truncate">
          {fallbackTitle || alt}
        </span>
      </div>
    );
  }

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailedSrc(src)}
      className={className}
    />
  );
}
