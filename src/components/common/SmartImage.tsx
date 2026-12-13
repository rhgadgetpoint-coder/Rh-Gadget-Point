import { useState } from 'react';
import { Cpu } from 'lucide-react';

interface SmartImageProps {
  src?: string;
  alt: string;
  className?: string;
  aspectClass?: string;
}

export function SmartImage({
  src,
  alt,
  className = 'w-full h-full object-cover',
  aspectClass = 'aspect-square',
}: SmartImageProps) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div
        className={`${aspectClass} w-full h-full flex flex-col items-center justify-center bg-gradient-to-br from-[#0E1624] via-[#090D16] to-[#06080D] text-slate-500 p-4 text-center select-none`}
        role="img"
        aria-label={alt}
      >
        <Cpu className="w-8 h-8 text-[#00A3FF]/60 mb-2" />
        <span className="text-xs font-medium text-slate-400 line-clamp-2 max-w-[16ch]">
          {alt}
        </span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}
