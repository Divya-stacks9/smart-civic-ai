import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  FileText,
  Clock,
  CheckCircle2,
  ArrowRight,
  Plus,
  MapPin,
  Calendar,
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { StatusBadge, CategoryBadge } from '@/components/complaint/Badges';
import { StatCard } from '@/components/complaint/StatCard';
import { categoryIcons } from '@/components/complaint/categories';
import { EmptyState, ErrorState } from '@/components/complaint/States';
import { complaintService } from '@/services/complaint.service';
import { formatDate } from '@/utils/format';
import type { Complaint, ComplaintStats } from '@/types';

export default function DashboardOverviewPage({ role }: { role: 'citizen' | 'authority' }) {
  const { user } = useAuth();
  const firstName = user?.fullName?.split(' ')[0] || 'there';
  const isAuthority = role === 'authority';

  const [stats, setStats] = useState<ComplaintStats | null>(null);
  const [recent, setRecent] = useState<Complaint[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    setError(null);
    try {
      const [statData, recentData] = await Promise.all([
        complaintService.getStats(user.id),
        complaintService.list(user.id, { sort: 'newest' }),
      ]);
      setStats(statData);
      setRecent(recentData.slice(0, 4));
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Unable to load your dashboard.';
      setError(message);
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    load();
  }, [load]);

  // Realtime: refresh when any of this citizen's complaints change.
  useEffect(() => {
    if (!user) return;
    const sub = complaintService.subscribeToCitizen(user.id, () => {
      load();
    });
    return () => {
      sub?.unsubscribe();
    };
  }, [user, load]);

  const cards: { icon: typeof FileText; label: string; value: string | number; tone: 'slate' | 'amber' | 'blue' | 'emerald'; loading?: boolean }[] = [
    { icon: FileText, label: 'Total complaints', value: stats?.total ?? 0, tone: 'slate', loading },
    { icon: Clock, label: 'Pending', value: stats?.pending ?? 0, tone: 'amber', loading },
    { icon: Clock, label: 'In Progress', value: stats?.inProgress ?? 0, tone: 'blue', loading },
    { icon: CheckCircle2, label: 'Resolved', value: stats?.resolved ?? 0, tone: 'emerald', loading },
  ];

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="animate-fade-up">
          <h2 className="text-2xl font-bold tracking-tight">
            Welcome back, {firstName}
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            {isAuthority
              ? "Here's what needs your attention today."
              : 'Track your civic reports and their progress.'}
          </p>
        </div>
        {!isAuthority && (
          <Button asChild className="bg-gradient-to-r from-blue-600 to-emerald-500 text-white hover:opacity-90">
            <Link to="/dashboard/reports/new">
              <Plus className="mr-2 h-4 w-4" />
              Report complaint
            </Link>
          </Button>
        )}
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map((c) => (
          <StatCard key={c.label} {...c} />
        ))}
      </div>

      <Card className="glass-card border-border/60">
        <CardHeader className="flex-row items-center justify-between space-y-0">
          <div>
            <CardTitle>Recent complaints</CardTitle>
            <p className="mt-1 text-sm text-muted-foreground">
              Your latest civic reports.
            </p>
          </div>
          <Button asChild variant="ghost" size="sm">
            <Link to="/dashboard/reports">
              View all
              <ArrowRight className="ml-1.5 h-4 w-4" />
            </Link>
          </Button>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="space-y-3">
              {Array.from({ length: 3 }).map((_, i) => (
                <div key={i} className="flex items-center gap-3 rounded-lg border border-border/60 p-4">
                  <Skeleton className="h-9 w-9 rounded-lg" />
                  <div className="flex-1 space-y-2">
                    <Skeleton className="h-4 w-1/2" />
                    <Skeleton className="h-3 w-1/3" />
                  </div>
                  <Skeleton className="h-5 w-20 rounded-md" />
                </div>
              ))}
            </div>
          ) : error ? (
            <ErrorState description={error} onRetry={load} />
          ) : recent.length === 0 ? (
            <EmptyState
              icon={<FileText className="h-6 w-6 text-blue-500" />}
              title="No complaints yet"
              description="Report your first civic concern and track it from your dashboard."
              action={
                <Button asChild className="bg-gradient-to-r from-blue-600 to-emerald-500 text-white hover:opacity-90">
                  <Link to="/dashboard/reports/new">
                    <Plus className="mr-2 h-4 w-4" />
                    Report complaint
                  </Link>
                </Button>
              }
            />
          ) : (
            <div className="space-y-2">
              {recent.map((c) => {
                const Icon = categoryIcons[c.category];
                return (
                  <Link
                    key={c.id}
                    to={`/dashboard/reports/${c.id}`}
                    className="flex items-center gap-3 rounded-lg border border-border/60 p-3.5 transition-colors hover:bg-accent/5"
                  >
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-blue-500/15 to-emerald-500/15">
                      <Icon className="h-4 w-4 text-blue-600 dark:text-blue-400" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold">{c.title}</p>
                      <div className="mt-0.5 flex flex-wrap items-center gap-x-3 gap-y-0.5 text-xs text-muted-foreground">
                        <span className="flex items-center gap-1">
                          <MapPin className="h-3 w-3" />
                          <span className="truncate max-w-[10rem]">{c.address}</span>
                        </span>
                        <span className="flex items-center gap-1">
                          <Calendar className="h-3 w-3" />
                          {formatDate(c.createdAt)}
                        </span>
                      </div>
                    </div>
                    <div className="flex shrink-0 items-center gap-2">
                      <CategoryBadge category={c.category} />
                      <StatusBadge status={c.status} />
                    </div>
                  </Link>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
