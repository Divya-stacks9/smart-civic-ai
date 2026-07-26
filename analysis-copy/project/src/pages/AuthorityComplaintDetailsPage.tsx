import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { toast } from 'sonner';
import {
  ArrowLeft,
  MapPin,
  Calendar,
  Clock,
  Compass,
  Loader2,
  ShieldCheck,
} from 'lucide-react';

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  StatusBadge,
  PriorityBadge,
  CategoryBadge,
} from '@/components/complaint/Badges';
import { categoryIcons } from '@/components/complaint/categories';
import { EmptyState, ErrorState } from '@/components/complaint/States';
import { ConfirmDialog } from '@/components/complaint/ConfirmDialog';
import { SuccessDialog } from '@/components/complaint/SuccessDialog';
import { complaintService } from '@/services/complaint.service';
import { formatDateTime, formatRelative } from '@/utils/format';
import type { Complaint, ComplaintPriority, ComplaintStatus } from '@/types';

export default function AuthorityComplaintDetailsPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const [complaint, setComplaint] = useState<Complaint | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [statusUpdate, setStatusUpdate] = useState<ComplaintStatus>('Pending');
  const [priorityUpdate, setPriorityUpdate] = useState<ComplaintPriority>('Medium');
  const [saving, setSaving] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [successOpen, setSuccessOpen] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');

  const load = useCallback(async () => {
    if (!id) return;
    setLoading(true);
    setError(null);
    try {
      const data = await complaintService.getById(id);
      setComplaint(data);
      if (data) {
        setStatusUpdate(data.status);
        setPriorityUpdate(data.priority);
      }
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Unable to load complaint.';
      setError(message);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    load();
  }, [load]);

  const handleStatusChange = async (newStatus: ComplaintStatus) => {
    if (!id || !complaint) return;
    setSaving(true);
    try {
      const updated = await complaintService.update(id, { status: newStatus });
      setComplaint(updated);
      setStatusUpdate(newStatus);
      setSuccessMsg(`Status updated to "${newStatus}".`);
      setSuccessOpen(true);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Unable to update status.';
      toast.error(message);
      setStatusUpdate(complaint.status);
    } finally {
      setSaving(false);
    }
  };

  const handlePriorityChange = async (newPriority: ComplaintPriority) => {
    if (!id || !complaint) return;
    setSaving(true);
    try {
      const updated = await complaintService.update(id, { priority: newPriority });
      setComplaint(updated);
      setPriorityUpdate(newPriority);
      setSuccessMsg(`Priority updated to "${newPriority}".`);
      setSuccessOpen(true);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Unable to update priority.';
      toast.error(message);
      setPriorityUpdate(complaint.priority);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!id) return;
    setDeleting(true);
    try {
      await complaintService.remove(id);
      toast.success('Complaint deleted.');
      navigate('/authority/queue', { replace: true });
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Unable to delete complaint.';
      toast.error(message);
    } finally {
      setDeleting(false);
      setDeleteOpen(false);
    }
  };

  if (loading) {
    return (
      <div className="mx-auto max-w-3xl space-y-6">
        <Skeleton className="h-5 w-40" />
        <Skeleton className="h-9 w-64" />
        <div className="glass-card space-y-4 p-6">
          <Skeleton className="h-6 w-3/4" />
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-2/3" />
          <div className="flex gap-2 pt-2">
            <Skeleton className="h-6 w-24 rounded-md" />
            <Skeleton className="h-6 w-20 rounded-md" />
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="mx-auto max-w-3xl">
        <ErrorState description={error} onRetry={load} />
      </div>
    );
  }

  if (!complaint) {
    return (
      <div className="mx-auto max-w-3xl">
        <EmptyState
          icon={<Compass className="h-6 w-6 text-blue-500" />}
          title="Complaint not found"
          description="This complaint may have been deleted or never existed."
          action={
            <Button asChild className="bg-gradient-to-r from-blue-600 to-emerald-500 text-white hover:opacity-90">
              <Link to="/authority/queue">Back to queue</Link>
            </Button>
          }
        />
      </div>
    );
  }

  const Icon = categoryIcons[complaint.category];

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div className="animate-fade-up">
        <Link
          to="/authority/queue"
          className="mb-3 inline-flex items-center gap-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to queue
        </Link>
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-blue-500/15 to-emerald-500/15">
              <Icon className="h-5 w-5 text-blue-600 dark:text-blue-400" />
            </div>
            <div>
              <h2 className="text-2xl font-bold tracking-tight">{complaint.title}</h2>
              <p className="text-sm text-muted-foreground">Complaint management</p>
            </div>
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setDeleteOpen(true)}
            className="text-destructive hover:bg-destructive/10"
          >
            Delete
          </Button>
        </div>
      </div>

      {/* Authority controls */}
      <Card className="glass-card border-border/60">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <ShieldCheck className="h-5 w-5 text-blue-600 dark:text-blue-400" />
            Authority controls
          </CardTitle>
          <CardDescription>
            Update the status and priority of this complaint.
          </CardDescription>
        </CardHeader>
        <CardContent className="grid gap-5 sm:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="status-update">Status</Label>
            <div className="flex items-center gap-3">
              <Select
                value={statusUpdate}
                onValueChange={(v) => handleStatusChange(v as ComplaintStatus)}
              >
                <SelectTrigger id="status-update" className="flex-1" disabled={saving}>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Pending">Pending</SelectItem>
                  <SelectItem value="In Progress">In Progress</SelectItem>
                  <SelectItem value="Resolved">Resolved</SelectItem>
                </SelectContent>
              </Select>
              {saving && <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />}
            </div>
            <p className="text-xs text-muted-foreground">Current: <StatusBadge status={complaint.status} /></p>
          </div>

          <div className="space-y-2">
            <Label htmlFor="priority-update">Priority</Label>
            <div className="flex items-center gap-3">
              <Select
                value={priorityUpdate}
                onValueChange={(v) => handlePriorityChange(v as ComplaintPriority)}
              >
                <SelectTrigger id="priority-update" className="flex-1" disabled={saving}>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Low">Low</SelectItem>
                  <SelectItem value="Medium">Medium</SelectItem>
                  <SelectItem value="High">High</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <p className="text-xs text-muted-foreground">Current: <PriorityBadge priority={complaint.priority} /></p>
          </div>
        </CardContent>
      </Card>

      {/* Details */}
      <Card className="glass-card border-border/60">
        <CardHeader>
          <CardTitle>Details</CardTitle>
        </CardHeader>
        <CardContent className="space-y-5">
          <div className="flex flex-wrap gap-2">
            <CategoryBadge category={complaint.category} />
            <PriorityBadge priority={complaint.priority} />
            <StatusBadge status={complaint.status} />
          </div>

          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Description
            </p>
            <p className="mt-1.5 whitespace-pre-wrap text-sm leading-relaxed text-foreground/90">
              {complaint.description}
            </p>
          </div>

          {complaint.imageUrl && (
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Image
              </p>
              <img
                src={complaint.imageUrl}
                alt={complaint.title}
                className="mt-2 max-h-96 w-full rounded-lg border border-border/60 object-cover"
              />
            </div>
          )}

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="rounded-lg border border-border/60 p-4">
              <p className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                <MapPin className="h-3.5 w-3.5" />
                Address
              </p>
              <p className="mt-1.5 text-sm text-foreground/90">{complaint.address}</p>
              {complaint.latitude !== null && complaint.longitude !== null && (
                <p className="mt-1 text-xs text-muted-foreground">
                  {complaint.latitude.toFixed(4)}, {complaint.longitude.toFixed(4)}
                </p>
              )}
            </div>
            <div className="rounded-lg border border-border/60 p-4">
              <p className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                <Calendar className="h-3.5 w-3.5" />
                Reported on
              </p>
              <p className="mt-1.5 text-sm text-foreground/90">
                {formatDateTime(complaint.createdAt)}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 rounded-lg bg-slate-50 px-4 py-3 text-xs text-muted-foreground dark:bg-slate-800/50">
            <Clock className="h-3.5 w-3.5" />
            Last updated {formatRelative(complaint.updatedAt)}
          </div>
        </CardContent>
      </Card>

      <ConfirmDialog
        open={deleteOpen}
        onOpenChange={setDeleteOpen}
        title="Delete this complaint?"
        description="This action cannot be undone. The complaint will be permanently removed from the system."
        confirmLabel="Delete"
        destructive
        loading={deleting}
        onConfirm={handleDelete}
      />

      <SuccessDialog
        open={successOpen}
        onOpenChange={setSuccessOpen}
        title="Update saved"
        description={successMsg}
        actionLabel="Done"
      />
    </div>
  );
}
