import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { toast } from 'sonner';
import { User as UserIcon, Mail, Shield, Calendar, Loader2 } from 'lucide-react';

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useAuth } from '@/context/AuthContext';
import { profileService } from '@/services/profile.service';
import { profileSchema, type ProfileForm } from '@/lib/validations';

export default function ProfilePage() {
  const { user } = useAuth();
  const [saving, setSaving] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isDirty },
  } = useForm<ProfileForm>({
    resolver: zodResolver(profileSchema),
    defaultValues: { fullName: '', avatarUrl: '' },
  });

  useEffect(() => {
    if (user) {
      reset({ fullName: user.fullName ?? '', avatarUrl: user.avatarUrl ?? undefined });
    }
  }, [user, reset]);

  const onSubmit = async (values: ProfileForm) => {
    if (!user) return;
    setSaving(true);
    try {
      await profileService.updateProfile(user.id, {
        fullName: values.fullName,
        avatarUrl: values.avatarUrl || null,
      });
      toast.success('Profile updated.');
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Unable to update profile.';
      toast.error(message);
    } finally {
      setSaving(false);
    }
  };

  const initials = (user?.fullName || user?.email || 'U')
    .split(' ')
    .map((p) => p[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div className="animate-fade-up">
        <h2 className="text-2xl font-bold tracking-tight">Profile</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Manage how your information appears across Smart Civic AI.
        </p>
      </div>

      <Card className="glass-card border-border/60">
        <CardHeader>
          <CardTitle>Avatar</CardTitle>
          <CardDescription>Your initials are used until you add a photo URL.</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex items-center gap-4">
            <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-600 to-emerald-500 text-xl font-bold text-white shadow-md">
              {initials}
            </div>
            <div>
              <p className="text-base font-semibold">{user?.fullName || 'Your name'}</p>
              <p className="text-sm text-muted-foreground">{user?.email}</p>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card className="glass-card border-border/60">
        <CardHeader>
          <CardTitle>Personal information</CardTitle>
          <CardDescription>Update your name and avatar URL.</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
            <div className="space-y-2">
              <Label htmlFor="fullName">Full name</Label>
              <Input id="fullName" placeholder="Jane Doe" {...register('fullName')} />
              {errors.fullName && <p className="text-xs text-destructive">{errors.fullName.message}</p>}
            </div>
            <div className="space-y-2">
              <Label htmlFor="avatarUrl">Avatar URL</Label>
              <Input id="avatarUrl" placeholder="https://..." {...register('avatarUrl')} />
              {errors.avatarUrl && <p className="text-xs text-destructive">{errors.avatarUrl.message}</p>}
            </div>
            <div className="flex justify-end">
              <Button type="submit" disabled={saving || !isDirty} className="bg-gradient-to-r from-blue-600 to-emerald-500 text-white hover:opacity-90">
                {saving ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
                Save changes
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      <Card className="glass-card border-border/60">
        <CardHeader>
          <CardTitle>Account details</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center gap-3 rounded-lg border border-border/60 px-4 py-3">
            <Mail className="h-4 w-4 text-blue-500" />
            <div className="flex-1">
              <p className="text-sm font-medium">Email</p>
              <p className="text-xs text-muted-foreground">{user?.email}</p>
            </div>
          </div>
          <div className="flex items-center gap-3 rounded-lg border border-border/60 px-4 py-3">
            <Shield className="h-4 w-4 text-emerald-500" />
            <div className="flex-1">
              <p className="text-sm font-medium">Role</p>
              <p className="text-xs capitalize text-muted-foreground">{user?.role}</p>
            </div>
          </div>
          <div className="flex items-center gap-3 rounded-lg border border-border/60 px-4 py-3">
            <UserIcon className="h-4 w-4 text-blue-500" />
            <div className="flex-1">
              <p className="text-sm font-medium">User ID</p>
              <p className="truncate text-xs text-muted-foreground">{user?.id}</p>
            </div>
          </div>
          <div className="flex items-center gap-3 rounded-lg border border-border/60 px-4 py-3">
            <Calendar className="h-4 w-4 text-emerald-500" />
            <div className="flex-1">
              <p className="text-sm font-medium">Joined</p>
              <p className="text-xs text-muted-foreground">
                {user ? new Date(user.createdAt).toLocaleDateString() : '—'}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
