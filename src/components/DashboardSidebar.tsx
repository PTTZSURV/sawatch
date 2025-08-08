
'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { Home, Tv, Shield, LogOut, Gift } from 'lucide-react';
import { Button } from './ui/button';
import { useUser } from '@/contexts/UserContext';
import { InstallPWA } from './InstallPWA';
import { Logo } from './Logo';

const navItems = [
    { href: '/dashboard', label: 'Dashboard', icon: Home },
    { href: '/dashboard/upgrade', label: 'Upgrade Plan', icon: Shield },
    { href: '/dashboard/refer', label: 'Refer & Earn', icon: Gift },
];

export function DashboardSidebar() {
    const pathname = usePathname();
    const router = useRouter();
    const { logout } = useUser();

    const handleLogout = () => {
        logout();
        router.push('/home');
    }

  return (
    <div className="flex h-full flex-col">
        <aside className="w-full bg-card flex-col p-4 flex">
            <div className="flex items-center gap-2 mb-8">
                <Logo className="h-8 w-8" />
                <span className="text-2xl font-bold font-headline">PesaWatch</span>
            </div>
            <nav className="flex-1 flex flex-col gap-2">
                {navItems.map((item) => (
                    <Link href={item.href} key={item.href}>
                        <Button
                            variant={pathname.startsWith(item.href) ? 'secondary' : 'ghost'}
                            className="w-full justify-start"
                        >
                            <item.icon className="mr-2 h-4 w-4" />
                            {item.label}
                        </Button>
                    </Link>
                ))}
            </nav>
            <div className="flex flex-col gap-2">
                <InstallPWA />
                <Button variant="ghost" className="w-full justify-start" onClick={handleLogout}>
                    <LogOut className="mr-2 h-4 w-4" />
                    Logout
                </Button>
            </div>
        </aside>
    </div>
  );
}
