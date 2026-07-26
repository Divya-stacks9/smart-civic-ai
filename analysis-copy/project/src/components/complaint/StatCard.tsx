import { Card, CardContent } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { cn } from '@/lib/utils';
import type { LucideIcon } from 'lucide-react';

export type StatTone = 'blue' | 'emerald' | 'amber' | 'slate' | 'red';

const toneStyles: Record<StatTone, string> = {
  blue: 'from-blue-500/15 to-blue-500/5 text-blue-600 dark:text-blue-400',
  emerald: 'from-emerald-500/15 to-emerald-500/5 text-emerald-600 dark:text-emerald-400',
  amber: 'from-amber-500/15 to-amber-500/5 text-amber-600 dark:text-amber-400',
  slate: 'from-slate-500/15 to-slate-500/5 text-slate-600 dark:text-slate-300',
  red: 'from-red-500/15 to-red-500/5 text-red-600 dark:text-red-400',
};

export interface StatCardProps {
  icon: LucideIcon;
  label: string;
  value: string | number;
  trend?: string;
  tone?: StatTone;
  loading?: boolean;
}

export function StatCard({
  icon: Icon,
  label,
  value,
  trend,
  tone = 'blue',
  loading = false,
}: StatCardProps) {
  return (
    <Card className="glass-card border-border/60 transition-transform duration-200 hover:-translate-y-0.5">
      <CardContent className="p-6">
        <div
          className={cn(
            'flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br',
            toneStyles[tone]
          )}
        >
          <Icon className="h-5 w-5" />
        </div>
        {loading ? (
          <Skeleton className="mt-4 h-8 w-16" />
        ) : (
          <p className="mt-4 text-2xl font-bold tracking-tight">{value}</p>
        )}
        <p className="text-sm text-muted-foreground">{label}</p>
        {trend && (
          <p className="mt-2 flex items-center gap-1 text-xs font-medium text-emerald-600">
            {trend}
          </p>
        )}
      </CardContent>
    </Card>
  );
}
