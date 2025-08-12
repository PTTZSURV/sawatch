
'use client';

import type { Ad } from '@/lib/types';
import { Button } from './ui/button';
import { Card, CardContent, CardFooter, CardHeader } from './ui/card';
import { X } from 'lucide-react';
import Link from 'next/link';
import Image from 'next/image';

interface AdInterstitialProps {
  ad: Ad;
  onClose: () => void;
}

export function AdInterstitial({ ad, onClose }: AdInterstitialProps) {
  return (
    <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center animate-in fade-in-50">
      <Card className="max-w-md w-full m-4 relative overflow-hidden">
        <Button
          variant="ghost"
          size="icon"
          className="absolute top-2 right-2 z-10 bg-black/30 text-white hover:bg-black/50 hover:text-white h-8 w-8"
          onClick={onClose}
        >
          <X className="h-5 w-5" />
        </Button>
        <CardHeader className="p-0">
          <Image
            src={ad.creative.imageUrl}
            alt={ad.creative.headline}
            width={500}
            height={300}
            className="w-full h-auto object-cover"
          />
        </CardHeader>
        <CardContent className="p-4 pt-2 text-center">
            <h3 className="font-bold text-lg">{ad.creative.headline}</h3>
            <p className="text-sm text-muted-foreground mt-1">{ad.creative.body}</p>
        </CardContent>
        <CardFooter>
            <Link href={ad.creative.url} target="_blank" rel="noopener noreferrer" className="w-full">
                <Button className="w-full bg-accent text-accent-foreground hover:bg-accent/90">{ad.creative.cta}</Button>
            </Link>
        </CardFooter>
      </Card>
    </div>
  );
}

    