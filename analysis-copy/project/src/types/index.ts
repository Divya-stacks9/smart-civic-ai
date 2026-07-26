export type UserRole = 'citizen' | 'authority';

export type AuthProvider = 'email';

export interface AppUser {
  id: string;
  email: string;
  fullName: string | null;
  role: UserRole;
  avatarUrl: string | null;
  createdAt: string;
}

export interface AuthSession {
  user: AppUser;
  accessToken: string;
}

export interface SignUpInput {
  email: string;
  password: string;
  fullName: string;
  role: UserRole;
}

export interface SignInInput {
  email: string;
  password: string;
}

export interface ResetPasswordInput {
  email: string;
}

export interface UpdatePasswordInput {
  password: string;
}

/* ---------- Complaint module ---------- */

export type ComplaintCategory =
  | 'Road Damage'
  | 'Garbage'
  | 'Street Light'
  | 'Water Leakage'
  | 'Drainage'
  | 'Electricity'
  | 'Other';

export type ComplaintPriority = 'Low' | 'Medium' | 'High';

export type ComplaintStatus = 'Pending' | 'In Progress' | 'Resolved';

export interface Complaint {
  id: string;
  citizenId: string;
  title: string;
  category: ComplaintCategory;
  description: string;
  address: string;
  latitude: number | null;
  longitude: number | null;
  priority: ComplaintPriority;
  status: ComplaintStatus;
  imageUrl: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface ComplaintInput {
  title: string;
  category: ComplaintCategory;
  description: string;
  address: string;
  latitude: number | null;
  longitude: number | null;
  priority: ComplaintPriority;
  imageUrl?: string | null;
}

export interface ComplaintUpdate {
  title?: string;
  category?: ComplaintCategory;
  description?: string;
  address?: string;
  latitude?: number | null;
  longitude?: number | null;
  priority?: ComplaintPriority;
  status?: ComplaintStatus;
  imageUrl?: string | null;
}

export type ComplaintSortKey = 'newest' | 'oldest' | 'priority' | 'status' | 'title';

export interface ComplaintStats {
  total: number;
  pending: number;
  inProgress: number;
  resolved: number;
}
