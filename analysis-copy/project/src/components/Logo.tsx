import { Link } from 'react-router-dom';
import { Landmark } from 'lucide-react';
import { cn } from '@/lib/utils';

interface LogoProps {
  className?: string;
  showText?: boolean;
}

export function Logo({ className, showText = true }: LogoProps) {
  return (
    <Link to="/" className={cn('flex items-center gap-2.5 group', className)}>
      <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-blue-600 to-emerald-500 text-white shadow-md shadow-blue-500/30 transition-transform group-hover:scale-105">
        <Landmark className="h-5 w-5" />
      </div>
      {showText && (
        <span className="text-lg font-bold tracking-tight">
          Smart<span className="text-gradient">Civic</span>
        </span>
      )}
    </Link>
  );
}
