import { useEffect, useRef, useState } from 'react';
import { Users, FileText, Clock, Building2 } from 'lucide-react';
import { SectionHeading } from '@/components/SectionHeading';

const stats = [
  { icon: Users, value: 142000, suffix: '+', label: 'Active citizens', decimals: 0 },
  { icon: FileText, value: 24891, suffix: '', label: 'Reports filed', decimals: 0 },
  { icon: Clock, value: 2.4, suffix: ' days', label: 'Avg. response time', decimals: 1 },
  { icon: Building2, value: 12, suffix: '', label: 'Municipalities', decimals: 0 },
];

function useCountUp(target: number, duration = 1500, decimals = 0) {
  const [value, setValue] = useState(0);
  const ref = useRef<HTMLDivElement>(null);
  const started = useRef(false);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting && !started.current) {
            started.current = true;
            const start = performance.now();
            const tick = (now: number) => {
              const progress = Math.min((now - start) / duration, 1);
              const eased = 1 - Math.pow(1 - progress, 3);
              setValue(target * eased);
              if (progress < 1) requestAnimationFrame(tick);
            };
            requestAnimationFrame(tick);
          }
        });
      },
      { threshold: 0.3 }
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [target, duration]);

  return { value: value.toFixed(decimals), ref };
}

function StatCard({
  icon: Icon,
  value,
  suffix,
  label,
  decimals,
}: {
  icon: typeof Users;
  value: number;
  suffix: string;
  label: string;
  decimals: number;
}) {
  const { value: animated, ref } = useCountUp(value, 1500, decimals);
  return (
    <div ref={ref} className="glass-card p-6 text-center transition-transform hover:-translate-y-1">
      <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br from-blue-500/15 to-emerald-500/15">
        <Icon className="h-6 w-6 text-blue-600 dark:text-blue-400" />
      </div>
      <p className="mt-4 text-3xl font-bold tracking-tight sm:text-4xl">
        {animated}
        <span className="text-gradient">{suffix}</span>
      </p>
      <p className="mt-1 text-sm text-muted-foreground">{label}</p>
    </div>
  );
}

export function StatisticsSection() {
  return (
    <section id="statistics" className="relative py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeading
          eyebrow="Impact"
          title={<>Real outcomes, <span className="text-gradient">measurable results</span></>}
          description="Smart Civic AI is already making a difference across the municipalities we serve."
        />
        <div className="mt-16 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {stats.map((s) => (
            <StatCard key={s.label} {...s} />
          ))}
        </div>
      </div>
    </section>
  );
}
