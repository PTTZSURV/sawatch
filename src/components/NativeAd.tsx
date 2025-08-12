
'use client';

import type { Ad } from '@/lib/types';
import { Button } from './ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from './ui/card';
import Link from 'next/link';
import Image from 'next/image';

export function NativeAd({ ad }: { ad: Ad }) {
  return (
    <Card className="w-full h-full flex flex-col md:flex-row items-center overflow-hidden transition-shadow hover:shadow-lg">
        <div className="w-full md:w-1/3 h-48 md:h-full relative">
            <Image
                src={ad.creative.imageUrl}
                alt={ad.creative.headline}
                fill
                className="object-cover"
            />
        </div>
      <div className="flex-1 p-6">
        <CardHeader>
          <CardDescription>Sponsored</CardDescription>
          <CardTitle>{ad.creative.headline}</CardTitle>
          <CardDescription>{ad.creative.body}</CardDescription>
        </CardHeader>
        <CardContent>
            <Link href={ad.creative.url} target="_blank" rel="noopener noreferrer">
                <Button className="bg-accent text-accent-foreground hover:bg-accent/90">
                    {ad.creative.cta}
                </Button>
            </Link>
        </CardContent>
      </div>
    </Card>
  );
}

    