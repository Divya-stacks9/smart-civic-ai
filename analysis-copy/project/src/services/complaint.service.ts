import { supabase } from '@/lib/supabase';
import type { PostgrestFilterBuilder } from '@supabase/postgrest-js';
import type {
  Complaint,
  ComplaintCategory,
  ComplaintInput,
  ComplaintPriority,
  ComplaintSortKey,
  ComplaintStats,
  ComplaintStatus,
  ComplaintUpdate,
} from '@/types';

const TABLE = 'complaints';

interface ComplaintRow {
  id: string;
  citizen_id: string;
  title: string;
  category: ComplaintCategory;
  description: string;
  address: string;
  latitude: number | null;
  longitude: number | null;
  priority: string;
  status: string;
  image_url: string | null;
  created_at: string;
  updated_at: string;
}

function toComplaint(row: ComplaintRow): Complaint {
  return {
    id: row.id,
    citizenId: row.citizen_id,
    title: row.title,
    category: row.category as ComplaintCategory,
    description: row.description,
    address: row.address,
    latitude: row.latitude,
    longitude: row.longitude,
    priority: row.priority as ComplaintPriority,
    status: row.status as ComplaintStatus,
    imageUrl: row.image_url,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function toInsert(row: ComplaintInput) {
  return {
    title: row.title,
    category: row.category,
    description: row.description,
    address: row.address,
    latitude: row.latitude,
    longitude: row.longitude,
    priority: row.priority,
    image_url: row.imageUrl ?? null,
    status: 'Pending' as const,
  };
}

function toUpdate(patch: ComplaintUpdate) {
  const update: Record<string, unknown> = {};
  if (patch.title !== undefined) update.title = patch.title;
  if (patch.category !== undefined) update.category = patch.category;
  if (patch.description !== undefined) update.description = patch.description;
  if (patch.address !== undefined) update.address = patch.address;
  if (patch.latitude !== undefined) update.latitude = patch.latitude;
  if (patch.longitude !== undefined) update.longitude = patch.longitude;
  if (patch.priority !== undefined) update.priority = patch.priority;
  if (patch.status !== undefined) update.status = patch.status;
  if (patch.imageUrl !== undefined) update.image_url = patch.imageUrl;
  return update;
}

export interface ListOptions {
  search?: string;
  category?: ComplaintCategory | 'all';
  status?: ComplaintStatus | 'all';
  priority?: ComplaintPriority | 'all';
  sort?: ComplaintSortKey;
}

const PRIORITY_RANK: Record<ComplaintPriority, number> = {
  High: 3,
  Medium: 2,
  Low: 1,
};

const STATUS_RANK: Record<ComplaintStatus, number> = {
  Pending: 1,
  'In Progress': 2,
  Resolved: 3,
};

type FilterBuilder = PostgrestFilterBuilder<any, any, any, any[], string, unknown, 'GET'>;

function applySort(query: FilterBuilder, opts: ListOptions): FilterBuilder {
  switch (opts.sort) {
    case 'oldest':
      return query.order('created_at', { ascending: true });
    case 'title':
      return query.order('title', { ascending: true });
    case 'priority':
    case 'status':
    case 'newest':
    default:
      return query.order('created_at', { ascending: false });
  }
}

function postSort(rows: ComplaintRow[], opts: ListOptions): ComplaintRow[] {
  if (opts.sort === 'priority') {
    return [...rows].sort(
      (a, b) =>
        PRIORITY_RANK[b.priority as ComplaintPriority] -
        PRIORITY_RANK[a.priority as ComplaintPriority]
    );
  }
  if (opts.sort === 'status') {
    return [...rows].sort(
      (a, b) =>
        STATUS_RANK[b.status as ComplaintStatus] -
        STATUS_RANK[a.status as ComplaintStatus]
    );
  }
  return rows;
}

function applyFilters(query: FilterBuilder, opts: ListOptions): FilterBuilder {
  let q = query;
  if (opts.category && opts.category !== 'all') {
    q = q.eq('category', opts.category);
  }
  if (opts.status && opts.status !== 'all') {
    q = q.eq('status', opts.status);
  }
  if (opts.priority && opts.priority !== 'all') {
    q = q.eq('priority', opts.priority);
  }
  if (opts.search && opts.search.trim()) {
    const term = opts.search.trim().replace(/[%,]/g, ' ');
    q = q.or(
      `title.ilike.%${term}%,description.ilike.%${term}%,address.ilike.%${term}%`
    );
  }
  return q;
}

function computeStats(rows: { status: string }[]): ComplaintStats {
  return {
    total: rows.length,
    pending: rows.filter((r) => r.status === 'Pending').length,
    inProgress: rows.filter((r) => r.status === 'In Progress').length,
    resolved: rows.filter((r) => r.status === 'Resolved').length,
  };
}

export const complaintService = {
  async list(citizenId: string, opts: ListOptions = {}): Promise<Complaint[]> {
    let query: FilterBuilder = supabase.from(TABLE).select('*').eq('citizen_id', citizenId) as FilterBuilder;
    query = applyFilters(query, opts);
    query = applySort(query, opts);
    const { data, error } = await query;
    if (error) throw error;
    if (!data) return [];
    return postSort(data as ComplaintRow[], opts).map(toComplaint);
  },

  async listAll(opts: ListOptions = {}): Promise<Complaint[]> {
    let query: FilterBuilder = supabase.from(TABLE).select('*') as FilterBuilder;
    query = applyFilters(query, opts);
    query = applySort(query, opts);
    const { data, error } = await query;
    if (error) throw error;
    if (!data) return [];
    return postSort(data as ComplaintRow[], opts).map(toComplaint);
  },

  async getRecentActivity(limit = 5): Promise<Complaint[]> {
    const { data, error } = await supabase
      .from(TABLE)
      .select('*')
      .order('updated_at', { ascending: false })
      .limit(limit);
    if (error) throw error;
    return ((data ?? []) as ComplaintRow[]).map(toComplaint);
  },

  async getById(id: string): Promise<Complaint | null> {
    const { data, error } = await supabase
      .from(TABLE)
      .select('*')
      .eq('id', id)
      .maybeSingle();
    if (error) throw error;
    if (!data) return null;
    return toComplaint(data as ComplaintRow);
  },

  async create(citizenId: string, input: ComplaintInput): Promise<Complaint> {
    const { data, error } = await supabase
      .from(TABLE)
      .insert({ ...toInsert(input), citizen_id: citizenId })
      .select('*')
      .single();
    if (error) throw error;
    return toComplaint(data as ComplaintRow);
  },

  async update(id: string, patch: ComplaintUpdate): Promise<Complaint> {
    const { data, error } = await supabase
      .from(TABLE)
      .update(toUpdate(patch))
      .eq('id', id)
      .select('*')
      .single();
    if (error) throw error;
    return toComplaint(data as ComplaintRow);
  },

  async remove(id: string): Promise<void> {
    const { error } = await supabase.from(TABLE).delete().eq('id', id);
    if (error) throw error;
  },

  async uploadImage(complaintId: string, file: File): Promise<string> {
    const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '-');
    const path = `${complaintId}/${Date.now()}-${safeName}`;
    const { data, error } = await supabase.storage.from('complaints').upload(path, file, {
      cacheControl: '3600',
      upsert: false,
    });
    if (error) throw error;
    const { data: publicData } = supabase.storage.from('complaints').getPublicUrl(data.path);
    return publicData.publicUrl;
  },

  async getStats(citizenId: string): Promise<ComplaintStats> {
    const { data, error } = await supabase
      .from(TABLE)
      .select('status')
      .eq('citizen_id', citizenId);
    if (error) throw error;
    return computeStats((data ?? []) as { status: string }[]);
  },

  async getGlobalStats(): Promise<ComplaintStats> {
    const { data, error } = await supabase.from(TABLE).select('status');
    if (error) throw error;
    return computeStats((data ?? []) as { status: string }[]);
  },

  subscribeToCitizen(
    citizenId: string,
    onChange: () => void
  ) {
    return supabase
      .channel(`complaints:citizen:${citizenId}`)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: TABLE,
          filter: `citizen_id=eq.${citizenId}`,
        },
        onChange
      )
      .subscribe();
  },

  subscribeToAll(onChange: () => void) {
    return supabase
      .channel('complaints:all')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: TABLE },
        onChange
      )
      .subscribe();
  },
};
