import { useCallback, useEffect, useMemo, useState } from 'react';
import { toast } from 'sonner';
import { Search, ArrowUpDown, Filter, FileText } from 'lucide-react';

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
import { ComplaintTable } from '@/components/complaint/ComplaintTable';
import { complaintService, type ListOptions } from '@/services/complaint.service';
import type {
  Complaint,
  ComplaintCategory,
  ComplaintPriority,
  ComplaintSortKey,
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

export default function AuthorityQueuePage() {
  const [complaints, setComplaints] = useState<Complaint[]>([]);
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
      const data = await complaintService.listAll(opts);
      setComplaints(data);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Unable to load complaints.';
      setError(message);
    } finally {
      setLoading(false);
    }
  }, [search, category, status, priority, sort]);

  useEffect(() => {
    const t = setTimeout(load, 250);
    return () => clearTimeout(t);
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
        <h2 className="text-2xl font-bold tracking-tight">Complaint queue</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          All civic complaints across your jurisdiction.
        </p>
      </div>

      <Card className="glass-card border-border/60">
        <CardHeader>
          <CardTitle>All complaints</CardTitle>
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
    </div>
  );
}
