import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { toast } from 'sonner';
import {
  ArrowLeft,
  MapPin,
  Calendar,
  Clock,
  Pencil,
  Trash2,
  X,
  Compass,
} from 'lucide-react';

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import {
  StatusBadge,
  PriorityBadge,
  CategoryBadge,
} from '@/components/complaint/Badges';
import { categoryIcons } from '@/components/complaint/categories';
import { EmptyState, ErrorState } from '@/components/complaint/States';
import { ConfirmDialog } from '@/components/complaint/ConfirmDialog';
import { ComplaintForm } from '@/components/complaint/ComplaintForm';
import { complaintService } from '@/services/complaint.service';
import { formatDateTime, formatRelative } from '@/utils/format';
import type { Complaint } from '@/types';
import type { ComplaintForm as ComplaintFormValues } from '@/lib/validations';

export default function ComplaintDetailsPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const [complaint, setComplaint] = useState<Complaint | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const load = async () => {
    if (!id) return;
    setLoading(true);
    setError(null);
    try {
      const data = await complaintService.getById(id);
      setComplaint(data);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Unable to load complaint.';
      setError(message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  // Realtime: refresh when this complaint changes (e.g. authority updates status).
  useEffect(() => {
    if (!id) return;
    const channel = complaintService.subscribeToAll(() => {
      load();
    });
    return () => {
      channel?.unsubscribe();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const handleSave = async (values: ComplaintFormValues, file: File | null) => {
    if (!id) return;
    setSaving(true);
    try {
      let updated = await complaintService.update(id, values);
      if (file) {
        const imageUrl = await complaintService.uploadImage(id, file);
        updated = await complaintService.update(id, { imageUrl });
      }
      setComplaint(updated);
      setEditing(false);
      toast.success('Complaint updated.');
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Unable to update complaint.';
      toast.error(message);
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
      navigate('/dashboard/reports', { replace: true });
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
              <Link to="/dashboard/reports">Back to my complaints</Link>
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
          to="/dashboard/reports"
          className="mb-3 inline-flex items-center gap-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to my complaints
        </Link>
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-blue-500/15 to-emerald-500/15">
              <Icon className="h-5 w-5 text-blue-600 dark:text-blue-400" />
            </div>
            <div>
              <h2 className="text-2xl font-bold tracking-tight">{complaint.title}</h2>
              <p className="text-sm text-muted-foreground">Complaint details</p>
            </div>
          </div>
          {!editing && (
            <div className="flex gap-2">
              <Button variant="outline" size="sm" onClick={() => setEditing(true)}>
                <Pencil className="mr-1.5 h-4 w-4" />
                Edit
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setDeleteOpen(true)}
                className="text-destructive hover:bg-destructive/10"
              >
                <Trash2 className="mr-1.5 h-4 w-4" />
                Delete
              </Button>
            </div>
          )}
        </div>
      </div>

      {editing ? (
        <Card className="glass-card border-border/60 animate-fade-up">
          <CardHeader className="flex-row items-center justify-between space-y-0">
            <div>
              <CardTitle>Edit complaint</CardTitle>
              <CardDescription>Update the details of your report.</CardDescription>
            </div>
            <Button variant="ghost" size="icon" onClick={() => setEditing(false)}>
              <X className="h-4 w-4" />
            </Button>
          </CardHeader>
          <CardContent>
            <ComplaintForm
              defaultValues={{
                title: complaint.title,
                category: complaint.category,
                description: complaint.description,
                address: complaint.address,
                latitude: complaint.latitude,
                longitude: complaint.longitude,
                priority: complaint.priority,
              }}
              onSubmit={handleSave}
              submitting={saving}
              submitLabel="Save changes"
              submitIcon="save"
            />
          </CardContent>
        </Card>
      ) : (
        <>
          {/* Status control */}
          <Card className="glass-card border-border/60">
            <CardContent className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-3">
                <span className="text-sm font-medium">Status:</span>
                <StatusBadge status={complaint.status} />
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
        </>
      )}

      <ConfirmDialog
        open={deleteOpen}
        onOpenChange={setDeleteOpen}
        title="Delete this complaint?"
        description="This action cannot be undone. The complaint and its history will be permanently removed."
        confirmLabel="Delete"
        destructive
        loading={deleting}
        onConfirm={handleDelete}
      />

    </div>
  );
}
