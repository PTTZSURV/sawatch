
'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Home, Shield, Gift } from 'lucide-react';
import { cn } from '@/lib/utils';

const navItems = [
    { href: '/dashboard', label: 'Dashboard', icon: Home },
    { href: '/dashboard/upgrade', label: 'Upgrade', icon: Shield },
    { href: '/dashboard/refer', label: 'Refer', icon: Gift },
];

export function BottomNavBar() {
    const pathname = usePathname();

  return (
    <div className="fixed bottom-0 left-0 right-0 z-40 border-t bg-background/95 backdrop-blur-sm md:hidden">
        <nav className="grid grid-cols-3 items-center justify-items-center h-16">
            {navItems.map((item) => {
                const isActive = pathname === item.href;
                return (
                     <Link href={item.href} key={item.href} className="flex flex-col items-center justify-center gap-1 w-full h-full">
                        <item.icon className={cn("h-6 w-6", isActive ? "text-primary" : "text-muted-foreground")} />
                        <span className={cn("text-xs font-medium", isActive ? "text-primary" : "text-muted-foreground")}>
                            {item.label}
                        </span>
                    </Link>
                )
            })}
        </nav>
    </div>
  );
}
