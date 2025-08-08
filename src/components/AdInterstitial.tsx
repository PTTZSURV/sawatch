
'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { InterstitialAdConfig } from '@/lib/types';
import { Button } from './ui/button';
import { X } from 'lucide-react';

interface AdInterstitialProps {
  ad: InterstitialAdConfig;
  onClose: () => void;
}

export function AdInterstitial({ ad, onClose }: AdInterstitialProps) {
  const [canClose, setCanClose] = useState(!ad.countdown || ad.countdown === 0);
  const [countdown, setCountdown] = useState(ad.countdown || 0);

  useEffect(() => {
    if (ad.countdown && ad.countdown > 0) {
      const timer = setInterval(() => {
        setCountdown(prev => {
          if (prev <= 1) {
            clearInterval(timer);
            setCanClose(true);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
      return () => clearInterval(timer);
    }
  }, [ad.countdown]);

  if (!ad.enabled) {
    onClose();
    return null;
  }
  
  const handleAdClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    window.open(ad.url, '_blank');
    onClose();
  }

  return (
    <div className="fixed inset-0 z-[101] bg-black/80 flex items-center justify-center animate-in fade-in-50" onClick={onClose}>
      <div className="relative bg-background rounded-lg shadow-xl overflow-hidden w-[90vw] max-w-sm h-auto flex flex-col" onClick={(e) => e.stopPropagation()}>
          <div className="absolute top-2 right-2 z-10">
              {canClose ? (
                 <Button variant="ghost" size="icon" onClick={onClose} className="bg-black/50 text-white hover:bg-black/70 hover:text-white h-8 w-8 rounded-full">
                    <X className="h-5 w-5" />
                 </Button>
              ) : (
                <div className="bg-black/50 text-white rounded-full h-8 w-8 flex items-center justify-center text-sm font-bold">
                    {countdown}
                </div>
              )}
          </div>
        <div className="relative aspect-video">
            <Image
              src={ad.imageUrl}
              alt={ad.headline || "Advertisement"}
              layout="fill"
              objectFit="cover"
            />
        </div>
        <div className="p-4 text-center">
            <h3 className="text-lg font-bold">{ad.headline}</h3>
            <p className="text-muted-foreground text-sm mt-1 mb-4">{ad.body}</p>
            <Button className="w-full" onClick={handleAdClick}>
                {ad.cta || 'Install'}
            </Button>
        </div>
      </div>
    </div>
  );
}
