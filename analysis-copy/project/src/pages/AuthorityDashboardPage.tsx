import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { toast } from 'sonner';
import {
  FileText,
  Clock,
  CheckCircle2,
  Search,
  ArrowUpDown,
  Filter,
  Activity,
  ArrowRight,
} from 'lucide-react';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { EmptyState, ErrorState } from '@/components/complaint/States';
import { StatCard } from '@/components/complaint/StatCard';
import { ComplaintTable } from '@/components/complaint/ComplaintTable';
import { StatusBadge, CategoryBadge } from '@/components/complaint/Badges';
import { categoryIcons } from '@/components/complaint/categories';
import { complaintService, type ListOptions } from '@/services/complaint.service';
import { formatRelative } from '@/utils/format';
import type {
  Complaint,
  ComplaintCategory,
  ComplaintPriority,
  ComplaintSortKey,
  ComplaintStats,
  ComplaintStatus,
} from '@/types';
import type { ComplaintUpdate } from '@/types';

const sortLabels: Record<ComplaintSortKey, string> = {
  newest: 'Newest first',
  oldest: 'Oldest first',
  priority: 'By priority',
  status: 'By status',
  title: 'A–Z',
};

export default function AuthorityDashboardPage() {
  const [stats, setStats] = useState<ComplaintStats | null>(null);
  const [complaints, setComplaints] = useState<Complaint[]>([]);
  const [recent, setRecent] = useState<Complaint[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [search, setSearch] = useState('');
  const [category, setCategory] = useState<ComplaintCategory | 'all'>('all');
  const [status, setStatus] = useState<ComplaintStatus | 'all'>('all');
  const [priority, setPriority] = useState<ComplaintPriority | 'all'>('all');
  const [sort, setSort] = useState<ComplaintSortKey>('newest');

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const opts: ListOptions = { search, category, status, priority, sort };
      const [statData, allData, activityData] = await Promise.all([
        complaintService.getGlobalStats(),
        complaintService.listAll(opts),
        complaintService.getRecentActivity(5),
      ]);
      setStats(statData);
      setComplaints(allData);
      setRecent(activityData);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Unable to load dashboard.';
      setError(message);
    } finally {
      setLoading(false);
    }
  }, [search, category, status, priority, sort]);

  useEffect(() => {
    const t = setTimeout(load, 250);
    return () => clearTimeout(t);
  }, [load]);

  // Realtime: refresh when any complaint changes.
  useEffect(() => {
    const sub = complaintService.subscribeToAll(() => {
      toast.info('Complaint data updated.', { duration: 2000 });
      load();
    });
    return () => {
      sub?.unsubscribe();
    };
  }, [load]);

  const hasFilters = useMemo(
    () =>
      Boolean(search.trim()) ||
      category !== 'all' ||
      status !== 'all' ||
      priority !== 'all',
    [search, category, status, priority]
  );

  const clearFilters = () => {
    setSearch('');
    setCategory('all');
    setStatus('all');
    setPriority('all');
    setSort('newest');
  };

  const handleUpdate = useCallback(
    async (id: string, patch: { status?: ComplaintStatus; priority?: ComplaintPriority }) => {
      try {
        await complaintService.update(id, patch as ComplaintUpdate);
        toast.success('Complaint updated.', { duration: 2000 });
        await load();
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Unable to update complaint.';
        toast.error(message);
      }
    },
    [load]
  );

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <div className="animate-fade-up">
        <h2 className="text-2xl font-bold tracking-tight">Authority Dashboard</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Monitor and manage all civic complaints across your jurisdiction.
        </p>
      </div>

      {/* Stats */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard icon={FileText} label="Total complaints" value={stats?.total ?? 0} tone="slate" loading={loading} />
        <StatCard icon={Clock} label="Pending" value={stats?.pending ?? 0} tone="amber" loading={loading} />
        <StatCard icon={Activity} label="In Progress" value={stats?.inProgress ?? 0} tone="blue" loading={loading} />
        <StatCard icon={CheckCircle2} label="Resolved" value={stats?.resolved ?? 0} tone="emerald" loading={loading} />
      </div>

      {/* Complaint table */}
      <Card className="glass-card border-border/60">
        <CardHeader className="flex-row items-center justify-between space-y-0">
          <div>
            <CardTitle>Complaint queue</CardTitle>
            <p className="mt-1 text-sm text-muted-foreground">
              Search, filter, and triage incoming reports.
            </p>
          </div>
          <Button asChild variant="ghost" size="sm">
            <Link to="/authority/queue">
              View all
              <ArrowRight className="ml-1.5 h-4 w-4" />
            </Link>
          </Button>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Toolbar */}
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search by title, description, or address..."
                className="pl-9"
                aria-label="Search complaints"
              />
            </div>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:flex">
              <Select value={category} onValueChange={(v) => setCategory(v as ComplaintCategory | 'all')}>
                <SelectTrigger className="w-full lg:w-[150px]" aria-label="Filter by category">
                  <span className="flex items-center gap-1.5">
                    <Filter className="h-3.5 w-3.5 text-muted-foreground" />
                    <SelectValue placeholder="Category" />
                  </span>
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All categories</SelectItem>
                  <SelectItem value="Road Damage">Road Damage</SelectItem>
                  <SelectItem value="Garbage">Garbage</SelectItem>
                  <SelectItem value="Street Light">Street Light</SelectItem>
                  <SelectItem value="Water Leakage">Water Leakage</SelectItem>
                  <SelectItem value="Drainage">Drainage</SelectItem>
                  <SelectItem value="Electricity">Electricity</SelectItem>
                  <SelectItem value="Other">Other</SelectItem>
                </SelectContent>
              </Select>
              <Select value={status} onValueChange={(v) => setStatus(v as ComplaintStatus | 'all')}>
                <SelectTrigger className="w-full lg:w-[140px]" aria-label="Filter by status">
                  <SelectValue placeholder="Status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All statuses</SelectItem>
                  <SelectItem value="Pending">Pending</SelectItem>
                  <SelectItem value="In Progress">In Progress</SelectItem>
                  <SelectItem value="Resolved">Resolved</SelectItem>
                </SelectContent>
              </Select>
              <Select value={priority} onValueChange={(v) => setPriority(v as ComplaintPriority | 'all')}>
                <SelectTrigger className="w-full lg:w-[130px]" aria-label="Filter by priority">
                  <SelectValue placeholder="Priority" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All priorities</SelectItem>
                  <SelectItem value="Low">Low</SelectItem>
                  <SelectItem value="Medium">Medium</SelectItem>
                  <SelectItem value="High">High</SelectItem>
                </SelectContent>
              </Select>
              <Select value={sort} onValueChange={(v) => setSort(v as ComplaintSortKey)}>
                <SelectTrigger className="w-full lg:w-[150px]" aria-label="Sort complaints">
                  <span className="flex items-center gap-1.5">
                    <ArrowUpDown className="h-3.5 w-3.5 text-muted-foreground" />
                    <SelectValue placeholder="Sort" />
                  </span>
                </SelectTrigger>
                <SelectContent>
                  {(Object.keys(sortLabels) as ComplaintSortKey[]).map((k) => (
                    <SelectItem key={k} value={k}>
                      {sortLabels[k]}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          {error ? (
            <ErrorState description={error} onRetry={load} />
          ) : complaints.length === 0 && !loading ? (
            <EmptyState
              icon={<FileText className="h-6 w-6 text-blue-500" />}
              title={hasFilters ? 'No matching complaints' : 'No complaints yet'}
              description={
                hasFilters
                  ? 'Try adjusting your search or filters.'
                  : 'Citizen complaints will appear here once they are filed.'
              }
              action={
                hasFilters ? (
                  <Button variant="outline" onClick={clearFilters}>
                    Clear filters
                  </Button>
                ) : undefined
              }
            />
          ) : (
            <>
              <p className="text-sm text-muted-foreground">
                {complaints.length} {complaints.length === 1 ? 'complaint' : 'complaints'}
                {hasFilters && ' matching your filters'}
              </p>
              <ComplaintTable
                complaints={complaints}
                loading={loading}
                linkPrefix="/authority/complaints"
                onUpdate={handleUpdate}
              />
            </>
          )}
        </CardContent>
      </Card>

      {/* Recent activity */}
      <Card className="glass-card border-border/60">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Activity className="h-5 w-5 text-blue-600 dark:text-blue-400" />
            Recent activity
          </CardTitle>
          <p className="mt-1 text-sm text-muted-foreground">
            Most recently updated complaints.
          </p>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="space-y-3">
              {Array.from({ length: 3 }).map((_, i) => (
                <div key={i} className="flex items-center gap-3 rounded-lg border border-border/60 p-3.5">
                  <div className="h-9 w-9 animate-pulse rounded-lg bg-primary/10" />
                  <div className="flex-1 space-y-1.5">
                    <div className="h-4 w-1/2 animate-pulse rounded bg-primary/10" />
                    <div className="h-3 w-1/3 animate-pulse rounded bg-primary/10" />
                  </div>
                </div>
              ))}
            </div>
          ) : recent.length === 0 ? (
            <p className="py-8 text-center text-sm text-muted-foreground">
              No recent activity.
            </p>
          ) : (
            <div className="space-y-2">
              {recent.map((c) => {
                const Icon = categoryIcons[c.category];
                return (
                  <Link
                    key={c.id}
                    to={`/authority/complaints/${c.id}`}
                    className="flex items-center gap-3 rounded-lg border border-border/60 p-3.5 transition-colors hover:bg-accent/5"
                  >
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-blue-500/15 to-emerald-500/15">
                      <Icon className="h-4 w-4 text-blue-600 dark:text-blue-400" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold">{c.title}</p>
                      <p className="text-xs text-muted-foreground">
                        Updated {formatRelative(c.updatedAt)}
                      </p>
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
