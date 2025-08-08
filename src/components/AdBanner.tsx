
'use client';

import Link from 'next/link';
import Image from 'next/image';
import { AdConfig } from '@/lib/types';
import { cn } from '@/lib/utils';
import { X } from 'lucide-react';
import { useState } from 'react';
import { Button } from './ui/button';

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
    <div className={cn("fixed bottom-0 left-0 right-0 z-50 p-2 bg-background/80 backdrop-blur-sm border-t", className)}>
       <div className="relative container mx-auto flex items-center gap-4">
         <button
            onClick={() => setIsOpen(false)}
            className="absolute -top-1 -right-1 bg-gray-600 text-white rounded-full p-0.5 hover:bg-black/80"
            aria-label="Close ad"
          >
            <X className="h-3 w-3" />
          </button>

          <Link href={ad.url} target="_blank" rel="noopener noreferrer" className="flex-shrink-0">
            <Image
                src={ad.imageUrl}
                alt={ad.headline || 'Advertisement'}
                width={64}
                height={64}
                className="rounded-lg"
            />
         </Link>

         <div className="flex-grow">
            <h4 className="font-bold text-sm">{ad.headline}</h4>
            <p className="text-xs text-muted-foreground">{ad.body}</p>
         </div>
         
         <Button asChild size="sm">
            <Link href={ad.url} target="_blank" rel="noopener noreferrer">
                {ad.cta || 'View'}
            </Link>
         </Button>
       </div>
    </div>
  );
}
