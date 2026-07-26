import { Link } from 'react-router-dom';
import {
  ArrowRight,
  ShieldCheck,
  Sparkles,
  MessageSquareText,
  MapPin,
  Bell,
  CheckCircle2,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { PublicNavbar } from '@/components/PublicNavbar';

const trustBadges = [
  { icon: ShieldCheck, label: 'Secure & private' },
  { icon: Sparkles, label: 'AI-assisted triage' },
  { icon: CheckCircle2, label: 'Transparent tracking' },
];

export function LandingHero() {
  return (
    <section className="relative overflow-hidden pt-16">
      <div className="pointer-events-none absolute inset-0 bg-grid opacity-40 [mask-image:radial-gradient(ellipse_at_top,black,transparent_70%)]" />
      <div className="pointer-events-none absolute -left-32 top-20 h-72 w-72 rounded-full bg-blue-500/20 blur-3xl" />
      <div className="pointer-events-none absolute -right-32 top-40 h-72 w-72 rounded-full bg-emerald-500/20 blur-3xl" />

      <div className="relative mx-auto max-w-7xl px-4 pb-20 pt-20 sm:px-6 lg:px-8 lg:pt-28">
        <div className="mx-auto max-w-3xl text-center">
          <div className="inline-flex items-center gap-2 rounded-full border border-border/60 bg-white/60 px-4 py-1.5 text-xs font-medium text-foreground/80 shadow-sm backdrop-blur dark:bg-slate-900/60">
            <span className="flex h-2 w-2 rounded-full bg-emerald-500" />
            Now serving 12+ municipalities nationwide
          </div>

          <h1 className="mt-6 text-4xl font-extrabold leading-[1.1] tracking-tight sm:text-5xl lg:text-6xl">
            A smarter way to{' '}
            <span className="text-gradient">connect citizens</span> with their city.
          </h1>
          <p className="mx-auto mt-6 max-w-2xl text-lg leading-relaxed text-muted-foreground">
            Smart Civic AI turns everyday civic concerns into actionable,
            trackable reports — so residents are heard and authorities respond
            faster, with full transparency.
          </p>

          <div className="mt-9 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Button
              asChild
              size="lg"
              className="w-full bg-gradient-to-r from-blue-600 to-emerald-500 text-white shadow-lg shadow-blue-500/25 hover:opacity-90 sm:w-auto"
            >
              <Link to="/register">
                Report your first concern
                <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </Button>
            <Button asChild size="lg" variant="outline" className="w-full sm:w-auto">
              <Link to="/login?role=authority">Authority login</Link>
            </Button>
          </div>

          <div className="mt-10 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-sm text-muted-foreground">
            {trustBadges.map((b) => (
              <div key={b.label} className="flex items-center gap-1.5">
                <b.icon className="h-4 w-4 text-emerald-500" />
                {b.label}
              </div>
            ))}
          </div>
        </div>

        {/* Hero preview card */}
        <div className="mx-auto mt-16 max-w-5xl animate-fade-up">
          <div className="glass-card overflow-hidden p-2">
            <div className="rounded-xl bg-gradient-to-br from-blue-50 to-emerald-50 p-6 dark:from-slate-900 dark:to-slate-800 sm:p-8">
              <div className="grid gap-4 sm:grid-cols-3">
                {[
                  { icon: MessageSquareText, label: 'Reports filed', value: '24,891', tone: 'blue' },
                  { icon: MapPin, label: 'Issues resolved', value: '18,204', tone: 'emerald' },
                  { icon: Bell, label: 'Avg. response', value: '2.4 days', tone: 'blue' },
                ].map((s) => (
                  <div
                    key={s.label}
                    className="rounded-xl border border-white/60 bg-white/70 p-4 shadow-sm backdrop-blur dark:border-white/10 dark:bg-slate-800/60"
                  >
                    <s.icon
                      className={
                        s.tone === 'emerald'
                          ? 'h-5 w-5 text-emerald-500'
                          : 'h-5 w-5 text-blue-500'
                      }
                    />
                    <p className="mt-3 text-2xl font-bold tracking-tight">{s.value}</p>
                    <p className="text-xs text-muted-foreground">{s.label}</p>
                  </div>
                ))}
              </div>
              <div className="mt-4 flex items-center justify-between rounded-xl border border-white/60 bg-white/70 px-5 py-4 backdrop-blur dark:border-white/10 dark:bg-slate-800/60">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-emerald-500/15">
                    <CheckCircle2 className="h-5 w-5 text-emerald-600" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold">Pothole on Maple Ave.</p>
                    <p className="text-xs text-muted-foreground">Resolved in 1.8 days · Public Works</p>
                  </div>
                </div>
                <span className="rounded-full bg-emerald-500/15 px-3 py-1 text-xs font-semibold text-emerald-600">
                  Resolved
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export { PublicNavbar };
