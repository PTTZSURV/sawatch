
'use client';

import { NativeAdConfig } from '@/lib/types';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from './ui/card';
import Image from 'next/image';
import Link from 'next/link';
import { Button } from './ui/button';

interface NativeAdProps {
  ad: NativeAdConfig;
}

export function NativeAd({ ad }: NativeAdProps) {
  if (!ad || !ad.enabled) {
    return null;
  }

  return (
    <Card className="overflow-hidden my-4">
        <Link href={ad.url} target="_blank" rel="noopener noreferrer" className="block">
            <div className="relative aspect-video">
                <Image 
                    src={ad.imageUrl}
                    alt={ad.headline}
                    layout="fill"
                    objectFit="cover"
                />
            </div>
            <CardHeader>
                <CardTitle className="text-lg">{ad.headline}</CardTitle>
            </CardHeader>
            <CardContent>
                <p className="text-muted-foreground text-sm">{ad.body}</p>
            </CardContent>
        </Link>
        <CardFooter>
            <Button asChild className="w-full">
                <Link href={ad.url} target="_blank" rel="noopener noreferrer">
                    {ad.cta}
                </Link>
            </Button>
        </CardFooter>
    </Card>
  );
}
