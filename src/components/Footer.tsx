
import Link from 'next/link';
import { Wallet } from 'lucide-react';

export function Footer() {
  return (
    <footer className="bg-primary/5 border-t">
      <div className="container mx-auto py-8 px-4">
        <div className="flex flex-col md:flex-row justify-between items-center gap-6">
          <div className="flex items-center gap-2">
            <Wallet className="h-6 w-6 text-primary" />
            <span className="text-xl font-bold font-headline">PesaWatch</span>
          </div>
          <nav className="flex gap-4 text-sm text-muted-foreground">
            <Link href="#" className="hover:text-primary">Terms of Service</Link>
            <Link href="#" className="hover:text-primary">Privacy Policy</Link>
          </nav>
          <p className="text-sm text-muted-foreground">&copy; {new Date().getFullYear()} PesaWatch. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
}
