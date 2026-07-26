import { lazy, Suspense } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from '@/context/AuthContext';
import { ProtectedRoute } from '@/components/ProtectedRoute';
import { Toaster } from '@/components/ui/sonner';

import LandingPage from '@/pages/LandingPage';
import LoginPage from '@/pages/LoginPage';
import RegisterPage from '@/pages/RegisterPage';
import ForgotPasswordPage from '@/pages/ForgotPasswordPage';
import NotFoundPage from '@/pages/NotFoundPage';

import { CitizenDashboardLayout } from '@/layouts/CitizenDashboardLayout';
import { AuthorityDashboardLayout } from '@/layouts/AuthorityDashboardLayout';

// Lazy-loaded dashboard pages for code-splitting.
const DashboardOverviewPage = lazy(() => import('@/pages/DashboardOverviewPage'));
const ReportComplaintPage = lazy(() => import('@/pages/ReportComplaintPage'));
const MyComplaintsPage = lazy(() => import('@/pages/MyComplaintsPage'));
const ComplaintDetailsPage = lazy(() => import('@/pages/ComplaintDetailsPage'));
const AuthorityDashboardPage = lazy(() => import('@/pages/AuthorityDashboardPage'));
const AuthorityQueuePage = lazy(() => import('@/pages/AuthorityQueuePage'));
const AuthorityComplaintDetailsPage = lazy(() => import('@/pages/AuthorityComplaintDetailsPage'));
const ProfilePage = lazy(() => import('@/pages/ProfilePage'));
const SettingsPage = lazy(() => import('@/pages/SettingsPage'));

function PageLoader() {
  return (
    <div className="flex min-h-[60vh] items-center justify-center">
      <div className="h-8 w-8 animate-spin rounded-full border-2 border-primary border-t-transparent" />
    </div>
  );
}

function CitizenOverview() {
  return <DashboardOverviewPage role="citizen" />;
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          {/* Public */}
          <Route path="/" element={<LandingPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/forgot-password" element={<ForgotPasswordPage />} />

          {/* Citizen dashboard */}
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute allow={['citizen']}>
                <CitizenDashboardLayout />
              </ProtectedRoute>
            }
          >
            <Route
              index
              element={
                <Suspense fallback={<PageLoader />}>
                  <CitizenOverview />
                </Suspense>
              }
            />
            <Route
              path="reports"
              element={
                <Suspense fallback={<PageLoader />}>
                  <MyComplaintsPage />
                </Suspense>
              }
            />
            <Route
              path="reports/new"
              element={
                <Suspense fallback={<PageLoader />}>
                  <ReportComplaintPage />
                </Suspense>
              }
            />
            <Route
              path="reports/:id"
              element={
                <Suspense fallback={<PageLoader />}>
                  <ComplaintDetailsPage />
                </Suspense>
              }
            />
            <Route
              path="map"
              element={
                <Suspense fallback={<PageLoader />}>
                  <CitizenOverview />
                </Suspense>
              }
            />
            <Route
              path="analytics"
              element={
                <Suspense fallback={<PageLoader />}>
                  <CitizenOverview />
                </Suspense>
              }
            />
          </Route>

          {/* Authority dashboard */}
          <Route
            path="/authority"
            element={
              <ProtectedRoute allow={['authority']}>
                <AuthorityDashboardLayout />
              </ProtectedRoute>
            }
          >
            <Route
              index
              element={
                <Suspense fallback={<PageLoader />}>
                  <AuthorityDashboardPage />
                </Suspense>
              }
            />
            <Route
              path="queue"
              element={
                <Suspense fallback={<PageLoader />}>
                  <AuthorityQueuePage />
                </Suspense>
              }
            />
            <Route
              path="complaints/:id"
              element={
                <Suspense fallback={<PageLoader />}>
                  <AuthorityComplaintDetailsPage />
                </Suspense>
              }
            />
          </Route>

          {/* Shared protected pages */}
          <Route
            path="/profile"
            element={
              <ProtectedRoute>
                <Suspense fallback={<PageLoader />}>
                  <ProfilePage />
                </Suspense>
              </ProtectedRoute>
            }
          />
          <Route
            path="/settings"
            element={
              <ProtectedRoute>
                <Suspense fallback={<PageLoader />}>
                  <SettingsPage />
                </Suspense>
              </ProtectedRoute>
            }
          />

          {/* Fallback */}
          <Route path="/404" element={<NotFoundPage />} />
          <Route path="*" element={<Navigate to="/404" replace />} />
        </Routes>
        <Toaster richColors position="top-right" />
      </BrowserRouter>
    </AuthProvider>
  );
}
