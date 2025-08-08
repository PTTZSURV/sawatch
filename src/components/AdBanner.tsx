
'use client';

import Link from 'next/link';
import Image from 'next/image';
import { AdConfig } from '@/lib/types';
import { cn } from '@/lib/utils';
import { X } from 'lucide-react';
import { useState } from 'react';

interface AdBannerProps {
  ad: AdConfig;
  className?: string;
}

export function AdBanner({ ad, className }: AdBannerProps) {
  const [isOpen, setIsOpen] = useState(true);

  if (!ad || !ad.enabled || !isOpen) {
    return null;
  }

  return (
    <div className={cn("fixed bottom-0 left-0 right-0 z-50 flex justify-center", className)}>
       <div className="relative w-full max-w-4xl">
         <Link href={ad.url} target="_blank" rel="noopener noreferrer" className="block">
            <Image
                src={ad.imageUrl}
                alt="Advertisement"
                width={728}
                height={90}
                className="w-full h-auto object-contain"
            />
         </Link>
          <button
            onClick={() => setIsOpen(false)}
            className="absolute top-0 right-0 bg-black/50 text-white rounded-full p-0.5 m-1 hover:bg-black/80"
            aria-label="Close ad"
          >
            <X className="h-3 w-3" />
          </button>
       </div>
    </div>
  );
}
