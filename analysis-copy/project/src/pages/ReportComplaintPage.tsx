import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { ArrowLeft, FilePlus2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { ComplaintForm } from '@/components/complaint/ComplaintForm';
import { complaintService } from '@/services/complaint.service';
import { useAuth } from '@/context/AuthContext';
import type { ComplaintForm as ComplaintFormValues } from '@/lib/validations';

export default function ReportComplaintPage() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [submitting, setSubmitting] = useState(false);

  const onSubmit = async (values: ComplaintFormValues, file: File | null) => {
    if (!user) return;
    setSubmitting(true);
    try {
      const complaint = await complaintService.create(user.id, values);
      if (file) {
        const imageUrl = await complaintService.uploadImage(complaint.id, file);
        await complaintService.update(complaint.id, { imageUrl });
      }
      toast.success('Complaint submitted successfully.');
      navigate(`/dashboard/reports/${complaint.id}`, { replace: true });
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Unable to submit complaint.';
      toast.error(message);
    } finally {
      setSubmitting(false);
    }
  };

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
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-blue-500/15 to-emerald-500/15">
            <FilePlus2 className="h-5 w-5 text-blue-600 dark:text-blue-400" />
          </div>
          <div>
            <h2 className="text-2xl font-bold tracking-tight">Report a complaint</h2>
            <p className="text-sm text-muted-foreground">
              Tell your local authority what needs fixing in your community.
            </p>
          </div>
        </div>
      </div>

      <Card className="glass-card border-border/60 animate-fade-up">
        <CardHeader>
          <CardTitle>Complaint details</CardTitle>
          <CardDescription>
            Provide as much detail as you can so the right department can act quickly.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <ComplaintForm onSubmit={onSubmit} submitting={submitting} submitLabel="Submit complaint" submitIcon="send" />
        </CardContent>
      </Card>
    </div>
  );
}
