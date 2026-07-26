import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { MapPin, ChevronRight, Loader2 } from 'lucide-react';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { StatusBadge, PriorityBadge, CategoryBadge } from '@/components/complaint/Badges';
import { categoryIcons } from '@/components/complaint/categories';
import { formatDate } from '@/utils/format';
import type { Complaint, ComplaintPriority, ComplaintStatus } from '@/types';

interface ComplaintTableProps {
  complaints: Complaint[];
  loading?: boolean;
  linkPrefix: string;
  onUpdate?: (id: string, patch: { status?: ComplaintStatus; priority?: ComplaintPriority }) => Promise<void>;
}

export function ComplaintTable({ complaints, loading = false, linkPrefix, onUpdate }: ComplaintTableProps) {
  if (loading) {
    return (
      <div className="overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-[40%]">Complaint</TableHead>
              <TableHead>Category</TableHead>
              <TableHead>Priority</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="hidden md:table-cell">Location</TableHead>
              <TableHead className="hidden lg:table-cell">Date</TableHead>
              <TableHead className="w-10" />
            </TableRow>
          </TableHeader>
          <TableBody>
            {Array.from({ length: 6 }).map((_, i) => (
              <TableRow key={i}>
                <TableCell>
                  <div className="flex items-center gap-3">
                    <Skeleton className="h-9 w-9 rounded-lg" />
                    <Skeleton className="h-4 w-40" />
                  </div>
                </TableCell>
                <TableCell><Skeleton className="h-5 w-20 rounded-md" /></TableCell>
                <TableCell><Skeleton className="h-5 w-16 rounded-md" /></TableCell>
                <TableCell><Skeleton className="h-5 w-20 rounded-md" /></TableCell>
                <TableCell className="hidden md:table-cell"><Skeleton className="h-3 w-28" /></TableCell>
                <TableCell className="hidden lg:table-cell"><Skeleton className="h-3 w-20" /></TableCell>
                <TableCell><Skeleton className="h-4 w-4" /></TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    );
  }

  if (complaints.length === 0) {
    return null;
  }

  return (
    <div className="overflow-x-auto">
      <Table>
        <TableHeader>
          <TableRow className="hover:bg-transparent">
            <TableHead className="w-[40%]">Complaint</TableHead>
            <TableHead>Category</TableHead>
            <TableHead>Priority</TableHead>
            <TableHead>Status</TableHead>
            <TableHead className="hidden md:table-cell">Location</TableHead>
            <TableHead className="hidden lg:table-cell">Date</TableHead>
            <TableHead className="w-10" />
          </TableRow>
        </TableHeader>
        <TableBody>
          {complaints.map((c) => {
            const Icon = categoryIcons[c.category];
            return (
              <AuthorityComplaintRow
                key={c.id}
                complaint={c}
                linkPrefix={linkPrefix}
                onUpdate={onUpdate}
              />
            );
          })}
        </TableBody>
      </Table>
    </div>
  );
}

function AuthorityComplaintRow({
  complaint: c,
  linkPrefix,
  onUpdate,
}: {
  complaint: Complaint;
  linkPrefix: string;
  onUpdate?: ComplaintTableProps['onUpdate'];
}) {
  const navigate = useNavigate();
  const Icon = categoryIcons[c.category];
  const [busy, setBusy] = useState(false);

  const handleUpdate = async (patch: { status?: ComplaintStatus; priority?: ComplaintPriority }) => {
    if (!onUpdate) return;
    setBusy(true);
    try {
      await onUpdate(c.id, patch);
    } finally {
      setBusy(false);
    }
  };

  return (
    <TableRow
      className="group cursor-pointer transition-colors hover:bg-accent/5"
      onClick={() => navigate(`${linkPrefix}/${c.id}`)}
    >
      <TableCell>
        <Link
          to={`${linkPrefix}/${c.id}`}
          className="flex items-center gap-3"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-blue-500/15 to-emerald-500/15">
            <Icon className="h-4 w-4 text-blue-600 dark:text-blue-400" />
          </div>
          <span className="truncate font-medium text-sm">{c.title}</span>
        </Link>
      </TableCell>
      <TableCell>
        <CategoryBadge category={c.category} />
      </TableCell>
      <TableCell>
        {onUpdate ? (
          <div className="flex items-center gap-1.5">
            <Select
              value={c.priority}
              onValueChange={(v) => handleUpdate({ priority: v as ComplaintPriority })}
              disabled={busy}
            >
              <SelectTrigger className="h-7 w-[100px] gap-1 px-2 text-xs" onClick={(e) => e.stopPropagation()}>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Low">Low</SelectItem>
                <SelectItem value="Medium">Medium</SelectItem>
                <SelectItem value="High">High</SelectItem>
              </SelectContent>
            </Select>
            {busy && <Loader2 className="h-3 w-3 animate-spin text-muted-foreground" />}
          </div>
        ) : (
          <PriorityBadge priority={c.priority} />
        )}
      </TableCell>
      <TableCell>
        {onUpdate ? (
          <div className="flex items-center gap-1.5">
            <Select
              value={c.status}
              onValueChange={(v) => handleUpdate({ status: v as ComplaintStatus })}
              disabled={busy}
            >
              <SelectTrigger className="h-7 w-[120px] gap-1 px-2 text-xs" onClick={(e) => e.stopPropagation()}>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Pending">Pending</SelectItem>
                <SelectItem value="In Progress">In Progress</SelectItem>
                <SelectItem value="Resolved">Resolved</SelectItem>
              </SelectContent>
            </Select>
          </div>
        ) : (
          <StatusBadge status={c.status} />
        )}
      </TableCell>
      <TableCell className="hidden max-w-[16rem] truncate text-sm text-muted-foreground md:table-cell">
        <span className="flex items-center gap-1">
          <MapPin className="h-3.5 w-3.5 shrink-0" />
          <span className="truncate">{c.address}</span>
        </span>
      </TableCell>
      <TableCell className="hidden text-sm text-muted-foreground lg:table-cell">
        {formatDate(c.createdAt)}
      </TableCell>
      <TableCell>
        <ChevronRight className="h-4 w-4 text-muted-foreground transition-transform group-hover:translate-x-0.5" />
      </TableCell>
    </TableRow>
  );
}
