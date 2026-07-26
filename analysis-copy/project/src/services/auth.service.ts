import { supabase } from '@/lib/supabase';
import { profileService } from '@/services/profile.service';
import type {
  AppUser,
  SignInInput,
  SignUpInput,
  UpdatePasswordInput,
} from '@/types';

export const authService = {
  async signUp({ email, password, fullName }: SignUpInput) {
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: { data: { fullName, role: 'citizen' } },
    });
    if (error) throw error;
    const u = data.user;
    if (!u) return null;
    // The handle_new_user trigger creates the profile row from metadata.
    // Fetch the authoritative profile to build the AppUser.
    const profile = await profileService.getProfile(u.id);
    if (profile) return profile;
    // Fallback while the trigger row is still propagating.
    return {
      id: u.id,
      email: u.email ?? email,
      fullName,
      role: 'citizen' as const,
      avatarUrl: null,
      createdAt: new Date().toISOString(),
    };
  },

  
async signIn({ email, password }: SignInInput) {
  console.log("Step 1");

  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });

  console.log("Step 2", { data, error });

  if (error) throw error;

  console.log("Step 3");

  const u = data.user;
  if (!u) return null;

  console.log("Step 4");

  const profile = await profileService.getProfile(u.id);

  console.log("Step 5", profile);

  return profile;
},
  async signOut() {
    const { error } = await supabase.auth.signOut();
    if (error) throw error;
  },

  async resetPassword(email: string) {
    const redirectTo = `${window.location.origin}/reset-password`;
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo,
    });
    if (error) throw error;
  },

  async updatePassword({ password }: UpdatePasswordInput) {
    const { error } = await supabase.auth.updateUser({ password });
    if (error) throw error;
  },

  async getCurrentUser(): Promise<AppUser | null> {
    const { data } = await supabase.auth.getUser();
    const u = data.user;
    if (!u) return null;
    const profile = await profileService.getProfile(u.id);
    if (profile) return profile;
    return {
      id: u.id,
      email: u.email ?? '',
      fullName: (u.user_metadata?.fullName as string) ?? null,
      role: 'citizen' as const,
      avatarUrl: null,
      createdAt: new Date().toISOString(),
    };
  },

  onAuthStateChange(callback: (user: AppUser | null) => void) {
    return supabase.auth.onAuthStateChange((_event, session) => {
      (async () => {
        const u = session?.user;
        if (!u) {
          callback(null);
          return;
        }
        const profile = await profileService.getProfile(u.id);
        if (profile) {
          callback(profile);
        } else {
          callback({
            id: u.id,
            email: u.email ?? '',
            fullName: (u.user_metadata?.fullName as string) ?? null,
            role: 'citizen' as const,
            avatarUrl: null,
            createdAt: new Date().toISOString(),
          });
        }
      })();
    });
  },
};
