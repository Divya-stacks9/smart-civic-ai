import { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { toast } from 'sonner';
import { Eye, EyeOff, LogIn, Shield } from 'lucide-react';

import { AuthLayout } from '@/layouts/AuthLayout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { authService } from '@/services/auth.service';
import { useAuth } from '@/context/AuthContext';
import { dashboardPathForRole } from '@/components/ProtectedRoute';
import { signInSchema, type SignInForm } from '@/lib/validations';
import { cn } from '@/lib/utils';

export default function LoginPage() {
  const [params] = useSearchParams();
  const authorityMode = params.get('role') === 'authority';
  const navigate = useNavigate();
  const { user, loading, signOut } = useAuth();
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!loading && user) {
      navigate(dashboardPathForRole(user.role), { replace: true });
    }
  }, [loading, navigate, user]);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<SignInForm>({
    resolver: zodResolver(signInSchema),
    defaultValues: { email: '', password: '' },
  });

  const onSubmit = async (values: SignInForm) => {
    setSubmitting(true);
    try {
      const user = await authService.signIn(values);
      if (authorityMode && user?.role !== 'authority') {
        await signOut();
        toast.error('This account is not an authority account.');
        return;
      }
      toast.success('Welcome back!');
      navigate(dashboardPathForRole(user?.role ?? 'citizen'), { replace: true });
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Unable to sign in.';
      toast.error(message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthLayout
      title={authorityMode ? 'Authority sign in' : 'Welcome back'}
      subtitle="Sign in to manage your civic engagement account."
    >
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
        {authorityMode && (
          <div className="flex items-center gap-2 rounded-lg border border-blue-200 bg-blue-50 px-3 py-2.5 text-sm text-blue-700 dark:border-blue-900 dark:bg-blue-950/50 dark:text-blue-300">
            <Shield className="h-4 w-4" />
            Authority portal access
          </div>
        )}

        <div className="space-y-2">
          <Label htmlFor="email">Email</Label>
          <Input
            id="email"
            type="email"
            placeholder="you@example.com"
            autoComplete="email"
            {...register('email')}
          />
          {errors.email && <p className="text-xs text-destructive">{errors.email.message}</p>}
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <Label htmlFor="password">Password</Label>
            <Link to="/forgot-password" className="text-xs text-blue-600 hover:underline dark:text-blue-400">
              Forgot password?
            </Link>
          </div>
          <div className="relative">
            <Input
              id="password"
              type={showPassword ? 'text' : 'password'}
              placeholder="••••••••"
              autoComplete="current-password"
              className="pr-10"
              {...register('password')}
            />
            <button
              type="button"
              onClick={() => setShowPassword((v) => !v)}
              className="absolute right-2 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
              tabIndex={-1}
            >
              {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>
          {errors.password && <p className="text-xs text-destructive">{errors.password.message}</p>}
        </div>

        <Button
          type="submit"
          disabled={submitting}
          className={cn('w-full bg-gradient-to-r from-blue-600 to-emerald-500 text-white hover:opacity-90')}
        >
          {submitting ? (
            <span className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
          ) : (
            <>
              <LogIn className="mr-2 h-4 w-4" />
              Sign in
            </>
          )}
        </Button>

        {!authorityMode && (
          <p className="text-center text-sm text-muted-foreground">
            Don&apos;t have an account?{' '}
            <Link to="/register" className="font-medium text-blue-600 hover:underline dark:text-blue-400">
              Create one
            </Link>
          </p>
        )}

        {authorityMode ? (
          <p className="text-center text-sm text-muted-foreground">
            Are you a citizen?{' '}
            <Link to="/login" className="font-medium text-blue-600 hover:underline dark:text-blue-400">
              Citizen login
            </Link>
          </p>
        ) : (
          <p className="text-center text-sm text-muted-foreground">
            Municipal official?{' '}
            <Link to="/login?role=authority" className="font-medium text-blue-600 hover:underline dark:text-blue-400">
              Authority login
            </Link>
          </p>
        )}
      </form>
    </AuthLayout>
  );
}
