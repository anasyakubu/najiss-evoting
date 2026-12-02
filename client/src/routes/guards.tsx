import { ReactNode } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '@/store/AuthContext';
import { FullPageSpinner } from '@/components/ui/LoadingSpinner';
import type { Role } from '@/types';

function SessionRetry() {
  return <div role="alert" className="mx-auto max-w-md px-4 py-16">
    <h1 className="font-display text-2xl">Unable to check your session</h1>
    <p className="my-4">Check your connection and try again.</p>
    <button className="btn-primary" onClick={() => window.location.reload()}>Try again</button>
  </div>;
}

/** Requires a signed-in student, else redirects to student login. */
export function StudentRoute({ children }: { children: ReactNode }) {
  const { student, loading, sessionErrors } = useAuth();
  const location = useLocation();
  if (loading) return <FullPageSpinner />;
  if (!student && sessionErrors.student) return <SessionRetry />;
  if (!student) return <Navigate to="/login" state={{ from: location.pathname }} replace />;
  return <>{children}</>;
}

/** Requires a signed-in admin, else redirects to admin login. */
export function AdminRoute({ children }: { children: ReactNode }) {
  const { admin, loading, sessionErrors } = useAuth();
  const location = useLocation();
  if (loading) return <FullPageSpinner />;
  if (!admin && sessionErrors.admin) return <SessionRetry />;
  if (!admin) return <Navigate to="/admin/login" state={{ from: location.pathname }} replace />;
  return <>{children}</>;
}

/** Requires a specific admin role. Falls back to the dashboard when unauthorized. */
export function RoleRoute({ roles, children }: { roles: Role[]; children: ReactNode }) {
  const { admin, loading, sessionErrors } = useAuth();
  if (loading) return <FullPageSpinner />;
  if (!admin && sessionErrors.admin) return <SessionRetry />;
  if (!admin) return <Navigate to="/admin/login" replace />;
  if (!roles.includes(admin.role)) return <Navigate to="/admin/dashboard" replace />;
  return <>{children}</>;
}
