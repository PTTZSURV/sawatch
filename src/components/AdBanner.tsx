
'use client';

import type { Ad } from '@/lib/types';
import { Button } from './ui/button';
import { Card, CardContent } from './ui/card';
import { X } from 'lucide-react';
import { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';

export function AdBanner({ ad }: { ad: Ad }) {
  const [isOpen, setIsOpen] = useState(true);

  if (!isOpen) return null;

  return (
    <div className="fixed bottom-0 left-0 right-0 z-50 p-2 bg-background/80 backdrop-blur-sm">
      <Card className="max-w-4xl mx-auto">
        <CardContent className="p-2 flex items-center gap-4 relative">
          <Button
            variant="ghost"
            size="icon"
            className="absolute top-1 right-1 h-6 w-6"
            onClick={() => setIsOpen(false)}
          >
            <X className="h-4 w-4" />
          </Button>
          <div className="relative w-16 h-16">
            <Image
              src={ad.creative.imageUrl}
              alt={ad.creative.headline}
              fill
              className="rounded-md object-cover"
            />
          </div>
          <div className="flex-1">
            <h3 className="font-bold text-sm">{ad.creative.headline}</h3>
            <p className="text-xs text-muted-foreground">{ad.creative.body}</p>
          </div>
          <Link href={ad.creative.url} target="_blank" rel="noopener noreferrer">
            <Button size="sm" className="bg-accent text-accent-foreground hover:bg-accent/90">
              {ad.creative.cta}
            </Button>
          </Link>
        </CardContent>
      </Card>
    </div>
  );
}
