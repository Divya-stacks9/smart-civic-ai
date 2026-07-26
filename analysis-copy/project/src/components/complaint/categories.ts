import {
  Construction,
  Trash2,
  Lightbulb,
  Droplets,
  Waves,
  Zap,
  HelpCircle,
  type LucideIcon,
} from 'lucide-react';
import type { ComplaintCategory } from '@/types';

export const categoryIcons: Record<ComplaintCategory, LucideIcon> = {
  'Road Damage': Construction,
  Garbage: Trash2,
  'Street Light': Lightbulb,
  'Water Leakage': Droplets,
  Drainage: Waves,
  Electricity: Zap,
  Other: HelpCircle,
};

export const categoryList: ComplaintCategory[] = [
  'Road Damage',
  'Garbage',
  'Street Light',
  'Water Leakage',
  'Drainage',
  'Electricity',
  'Other',
];
