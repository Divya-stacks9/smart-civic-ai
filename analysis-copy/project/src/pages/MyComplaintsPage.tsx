import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { toast } from 'sonner';
import {
  Search,
  Plus,
  FileText,
  ArrowUpDown,
  Filter,
  MapPin,
  Calendar,
  Loader2,
} from 'lucide-react';

import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Skeleton } from '@/components/ui/skeleton';
import {
  StatusBadge,
  PriorityBadge,
  CategoryBadge,
} from '@/components/complaint/Badges';
import { EmptyState, ErrorState } from '@/components/complaint/States';
import { categoryIcons } from '@/components/complaint/categories';
import { complaintService, type ListOptions } from '@/services/complaint.service';
import { useAuth } from '@/context/AuthContext';
import type {
  Complaint,
  ComplaintCategory,
  ComplaintSortKey,
  ComplaintStatus,
  ComplaintPriority,
} from '@/types';

const sortLabels: Record<ComplaintSortKey, string> = {
  newest: 'Newest first',
  oldest: 'Oldest first',
  priority: 'By priority',
  status: 'By status',
  title: 'A–Z',
};

function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

function ComplaintCard({ complaint }: { complaint: Complaint }) {
  const Icon = categoryIcons[complaint.category];
  return (
    <Link to={`/dashboard/reports/${complaint.id}`} className="block">
      <Card className="glass-card border-border/60 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lg hover:shadow-blue-500/10">
        <CardContent className="p-5">
          <div className="flex items-start gap-4">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-blue-500/15 to-emerald-500/15">
              <Icon className="h-5 w-5 text-blue-600 dark:text-blue-400" />
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex items-start justify-between gap-3">
                <h3 className="truncate text-base font-semibold leading-snug">
                  {complaint.title}
                </h3>
                <StatusBadge status={complaint.status} className="shrink-0" />
              </div>
              <p className="mt-1.5 line-clamp-2 text-sm text-muted-foreground">
                {complaint.description}
              </p>
              <div className="mt-3 flex flex-wrap items-center gap-2">
                <CategoryBadge category={complaint.category} />
                <PriorityBadge priority={complaint.priority} />
              </div>
              <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground">
                <span className="flex items-center gap-1">
                  <MapPin className="h-3.5 w-3.5" />
                  <span className="truncate max-w-[12rem]">{complaint.address}</span>
                </span>
                <span className="flex items-center gap-1">
                  <Calendar className="h-3.5 w-3.5" />
                  {formatDate(complaint.createdAt)}
                </span>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </Link>
  );
}

export default function MyComplaintsPage() {
  const { user } = useAuth();
  const [complaints, setComplaints] = useState<Complaint[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [search, setSearch] = useState('');
  const [category, setCategory] = useState<ComplaintCategory | 'all'>('all');
  const [status, setStatus] = useState<ComplaintStatus | 'all'>('all');
  const [priority, setPriority] = useState<ComplaintPriority | 'all'>('all');
  const [sort, setSort] = useState<ComplaintSortKey>('newest');

  const load = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    setError(null);
    try {
      const opts: ListOptions = { search, category, status, priority, sort };
      const data = await complaintService.list(user.id, opts);
      setComplaints(data);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Unable to load complaints.';
      setError(message);
    } finally {
      setLoading(false);
    }
  }, [user, search, category, status, priority, sort]);

  useEffect(() => {
    const t = setTimeout(load, 250);
    return () => clearTimeout(t);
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

  const hasFilters = useMemo(
    () => Boolean(search.trim()) || category !== 'all' || status !== 'all' || priority !== 'all',
    [search, category, status, priority]
  );

  const clearFilters = () => {
    setSearch('');
    setCategory('all');
    setStatus('all');
    setPriority('all');
    setSort('newest');
  };

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="animate-fade-up">
          <h2 className="text-2xl font-bold tracking-tight">My complaints</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            View, search, and track the status of your civic reports.
          </p>
        </div>
        <Button asChild className="bg-gradient-to-r from-blue-600 to-emerald-500 text-white hover:opacity-90">
          <Link to="/dashboard/reports/new">
            <Plus className="mr-2 h-4 w-4" />
            Report complaint
          </Link>
        </Button>
      </div>

      {/* Toolbar */}
      <div className="glass-card flex flex-col gap-3 p-4 lg:flex-row lg:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by title, description, or address..."
            className="pl-9"
          />
        </div>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:flex">
          <Select value={category} onValueChange={(v) => setCategory(v as ComplaintCategory | 'all')}>
            <SelectTrigger className="w-full lg:w-[150px]">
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
            <SelectTrigger className="w-full lg:w-[140px]">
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
            <SelectTrigger className="w-full lg:w-[130px]">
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
            <SelectTrigger className="w-full lg:w-[150px]">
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

      {/* Results */}
      {loading ? (
        <div className="grid gap-4 sm:grid-cols-2">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="glass-card p-5">
              <div className="flex gap-4">
                <Skeleton className="h-11 w-11 rounded-xl" />
                <div className="flex-1 space-y-2">
                  <Skeleton className="h-4 w-3/4" />
                  <Skeleton className="h-3 w-full" />
                  <Skeleton className="h-3 w-2/3" />
                  <div className="flex gap-2 pt-1">
                    <Skeleton className="h-5 w-20 rounded-md" />
                    <Skeleton className="h-5 w-16 rounded-md" />
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : error ? (
        <ErrorState description={error} onRetry={load} />
      ) : complaints.length === 0 ? (
        <EmptyState
          icon={<FileText className="h-6 w-6 text-blue-500" />}
          title={hasFilters ? 'No matching complaints' : 'No complaints yet'}
          description={
            hasFilters
              ? 'Try adjusting your search or filters to find what you are looking for.'
              : 'Report your first civic concern and track it here.'
          }
          action={
            hasFilters ? (
              <Button variant="outline" onClick={clearFilters}>
                Clear filters
              </Button>
            ) : (
              <Button asChild className="bg-gradient-to-r from-blue-600 to-emerald-500 text-white hover:opacity-90">
                <Link to="/dashboard/reports/new">
                  <Plus className="mr-2 h-4 w-4" />
                  Report complaint
                </Link>
              </Button>
            )
          }
        />
      ) : (
        <>
          <p className="text-sm text-muted-foreground">
            {complaints.length} {complaints.length === 1 ? 'complaint' : 'complaints'}
            {hasFilters && ' matching your filters'}
          </p>
          <div className="grid gap-4 sm:grid-cols-2">
            {complaints.map((c) => (
              <ComplaintCard key={c.id} complaint={c} />
            ))}
          </div>
        </>
      )}
    </div>
  );
}
