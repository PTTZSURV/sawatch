
'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { Home, Shield, Gift, LogOut } from 'lucide-react';
import { Button } from './ui/button';
import { useUser } from '@/contexts/UserContext';
import { cn } from '@/lib/utils';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"


const navItems = [
    { href: '/dashboard', label: 'Dashboard', icon: Home },
    { href: '/dashboard/upgrade', label: 'Upgrade', icon: Shield },
    { href: '/dashboard/refer', label: 'Refer', icon: Gift },
];

export function BottomNavBar() {
    const pathname = usePathname();
    const router = useRouter();
    const { logout } = useUser();

    const handleLogout = () => {
        logout();
        router.push('/home');
    }

  return (
    <div className="fixed bottom-0 left-0 right-0 z-40 border-t bg-background/95 backdrop-blur-sm md:hidden">
        <nav className="grid grid-cols-4 items-center justify-items-center h-16">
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
             <div className="flex flex-col items-center justify-center gap-1 w-full h-full text-muted-foreground" onClick={handleLogout}>
                <LogOut className="h-6 w-6" />
                <span className="text-xs font-medium">Logout</span>
            </div>
        </nav>
    </div>
  );
}
