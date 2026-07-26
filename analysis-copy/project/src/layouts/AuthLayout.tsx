import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, ShieldCheck, Sparkles, BarChart3 } from 'lucide-react';
import { Logo } from '@/components/Logo';

interface AuthLayoutProps {
  children: ReactNode;
  title: string;
  subtitle: string;
  backTo?: string;
  backLabel?: string;
}

const highlights = [
  { icon: ShieldCheck, text: 'Bank-grade security & privacy' },
  { icon: Sparkles, text: 'AI-assisted complaint triage' },
  { icon: BarChart3, text: 'Real-time civic analytics' },
];

export function AuthLayout({
  children,
  title,
  subtitle,
  backTo = '/',
  backLabel = 'Back to home',
}: AuthLayoutProps) {
  return (
    <div className="relative min-h-screen overflow-hidden bg-background">
      <div className="pointer-events-none absolute -left-40 -top-40 h-96 w-96 rounded-full bg-blue-500/20 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-40 -right-40 h-96 w-96 rounded-full bg-emerald-500/20 blur-3xl" />

      <div className="relative grid min-h-screen lg:grid-cols-2">
        {/* Brand panel */}
        <div className="hidden flex-col justify-between p-12 lg:flex">
          <Logo />
          <div className="max-w-md">
            <h2 className="text-3xl font-bold leading-tight tracking-tight">
              The intelligent bridge between{' '}
              <span className="text-gradient">citizens and authorities</span>.
            </h2>
            <p className="mt-4 text-muted-foreground">
              Report issues, track progress, and hold your local government
              accountable — all in one transparent platform.
            </p>
            <ul className="mt-8 space-y-4">
              {highlights.map((h) => (
                <li key={h.text} className="flex items-center gap-3">
                  <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-white/70 shadow-sm dark:bg-slate-800/70">
                    <h.icon className="h-4 w-4 text-blue-600 dark:text-blue-400" />
                  </div>
                  <span className="text-sm font-medium text-foreground/80">{h.text}</span>
                </li>
              ))}
            </ul>
          </div>
          <p className="text-xs text-muted-foreground">
            © {new Date().getFullYear()} Smart Civic AI
          </p>
        </div>

        {/* Form panel */}
        <div className="flex flex-col justify-center px-6 py-12 sm:px-10 lg:px-16">
          <div className="mx-auto w-full max-w-md">
            <div className="mb-8 lg:hidden">
              <Logo />
            </div>
            <Link
              to={backTo}
              className="mb-6 inline-flex items-center gap-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground"
            >
              <ArrowLeft className="h-4 w-4" />
              {backLabel}
            </Link>
            <div className="mb-8">
              <h1 className="text-2xl font-bold tracking-tight">{title}</h1>
              <p className="mt-2 text-sm text-muted-foreground">{subtitle}</p>
            </div>
            <div className="animate-fade-up">{children}</div>
          </div>
        </div>
      </div>
    </div>
  );
}
