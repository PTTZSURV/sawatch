
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Logo } from './Logo';

export function Header() {
  return (
    <header className="bg-background/80 backdrop-blur-sm sticky top-0 z-40 border-b">
      <div className="container mx-auto flex justify-between items-center h-16 px-4">
        <Link href="/home" className="flex items-center gap-2">
          <Logo className="h-8 w-8" />
          <span className="text-xl font-bold font-headline">PesaWatch</span>
        </Link>
        <nav className="flex items-center gap-4">
          <Link href="/login">
            <Button variant="ghost">Login</Button>
          </Link>
          <Link href="/login">
            <Button className="bg-primary text-primary-foreground hover:bg-primary/90">Sign Up</Button>
          </Link>
        </nav>
      </div>
    </header>
  );
}
