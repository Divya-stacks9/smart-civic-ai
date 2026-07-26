import { supabase } from '@/lib/supabase';
import type { AppUser, UserRole } from '@/types';

export interface ProfileUpdate {
  fullName?: string;
  avatarUrl?: string | null;
}

export const profileService = {
  async getProfile(id: string): Promise<AppUser | null> {
    const { data, error } = await supabase
      .from('profiles')
      .select('id, email, full_name, role, avatar_url, created_at')
      .eq('id', id)
      .maybeSingle();
    if (error) throw error;
    if (!data) return null;
    return {
      id: data.id,
      email: data.email,
      fullName: data.full_name,
      role: data.role as UserRole,
      avatarUrl: data.avatar_url,
      createdAt: data.created_at,
    };
  },

  async updateProfile(id: string, patch: ProfileUpdate): Promise<void> {
    const update: Record<string, unknown> = {};
    if (patch.fullName !== undefined) update.full_name = patch.fullName;
    if (patch.avatarUrl !== undefined) update.avatar_url = patch.avatarUrl;
    const { error } = await supabase.from('profiles').update(update).eq('id', id);
    if (error) throw error;
  },
};
