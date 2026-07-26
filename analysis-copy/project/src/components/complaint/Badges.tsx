import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import type { ComplaintCategory, ComplaintPriority, ComplaintStatus } from '@/types';

const statusStyles: Record<ComplaintStatus, string> = {
  Pending: 'bg-amber-100 text-amber-700 border-amber-200 dark:bg-amber-950/50 dark:text-amber-300 dark:border-amber-900',
  'In Progress': 'bg-blue-100 text-blue-700 border-blue-200 dark:bg-blue-950/50 dark:text-blue-300 dark:border-blue-900',
  Resolved: 'bg-emerald-100 text-emerald-700 border-emerald-200 dark:bg-emerald-950/50 dark:text-emerald-300 dark:border-emerald-900',
};

const priorityStyles: Record<ComplaintPriority, string> = {
  Low: 'bg-slate-100 text-slate-600 border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700',
  Medium: 'bg-orange-100 text-orange-700 border-orange-200 dark:bg-orange-950/50 dark:text-orange-300 dark:border-orange-900',
  High: 'bg-red-100 text-red-700 border-red-200 dark:bg-red-950/50 dark:text-red-300 dark:border-red-900',
};

export function StatusBadge({ status, className }: { status: ComplaintStatus; className?: string }) {
  return (
    <Badge variant="outline" className={cn(statusStyles[status], className)}>
      {status}
    </Badge>
  );
}

export function PriorityBadge({ priority, className }: { priority: ComplaintPriority; className?: string }) {
  return (
    <Badge variant="outline" className={cn(priorityStyles[priority], className)}>
      {priority}
    </Badge>
  );
}

const categoryStyles: Record<ComplaintCategory, string> = {
  'Road Damage': 'bg-stone-100 text-stone-700 dark:bg-stone-800 dark:text-stone-300',
  Garbage: 'bg-green-100 text-green-700 dark:bg-green-950/50 dark:text-green-300',
  'Street Light': 'bg-yellow-100 text-yellow-700 dark:bg-yellow-950/50 dark:text-yellow-300',
  'Water Leakage': 'bg-cyan-100 text-cyan-700 dark:bg-cyan-950/50 dark:text-cyan-300',
  Drainage: 'bg-teal-100 text-teal-700 dark:bg-teal-950/50 dark:text-teal-300',
  Electricity: 'bg-amber-100 text-amber-700 dark:bg-amber-950/50 dark:text-amber-300',
  Other: 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300',
};

export function CategoryBadge({ category, className }: { category: ComplaintCategory; className?: string }) {
  return (
    <Badge variant="outline" className={cn('border-transparent', categoryStyles[category], className)}>
      {category}
    </Badge>
  );
}
