import { createContext, useContext, useEffect, useMemo, useState, ReactNode } from 'react';
import { api, ApiError } from '@/lib/api';
import type { AdminUser, StudentUser } from '@/types';

interface AuthState {
  admin: AdminUser | null;
  student: StudentUser | null;
  loading: boolean;
  sessionErrors: { student: boolean; admin: boolean };
}

interface AuthContextValue extends AuthState {
  loginAdmin: (username: string, password: string) => Promise<void>;
  logoutAdmin: () => Promise<void>;
  loginStudent: (identifier: string, password: string, useLga?: boolean) => Promise<void>;
  registerStudent: (payload: {
    registrationNumber: string;
    lga: string;
    email: string;
    password: string;
    confirmPassword: string;
  }) => Promise<void>;
  logoutStudent: () => Promise<void>;
  refreshStudent: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [admin, setAdmin] = useState<AdminUser | null>(null);
  const [student, setStudent] = useState<StudentUser | null>(null);
  const [loading, setLoading] = useState(true);

  const [sessionErrors, setSessionErrors] = useState({ admin: false, student: false });
  // On load, silently probe both sessions (cookies) so refreshes stay signed in.
  useEffect(() => {
    let active = true;
    (async () => {
      const [adminRes, studentRes] = await Promise.allSettled([
        api.get<{ admin: AdminUser }>('/auth/admin/me'),
        api.get<{ student: StudentUser }>('/auth/student/me'),
      ]);
      if (!active) return;
      if (adminRes.status === 'fulfilled') setAdmin(adminRes.value.admin);
      if (studentRes.status === 'fulfilled') setStudent(studentRes.value.student);
      const unavailable = (result: PromiseSettledResult<unknown>) =>
        result.status === 'rejected' && !(result.reason instanceof ApiError && result.reason.status === 401);
      setSessionErrors({ admin: unavailable(adminRes), student: unavailable(studentRes) });
      setLoading(false);
    })();
    return () => {
      active = false;
    };
  }, []);

  const loginAdmin = async (username: string, password: string) => {
    const res = await api.post<{ admin: AdminUser }>('/auth/admin/login', { username, password });
    setSessionErrors(e => ({ ...e, admin: false }));
    setAdmin(res.admin);
  };

  const logoutAdmin = async () => {
    try {
      await api.post('/auth/admin/logout');
    } catch {
      /* ignore */
    }
    setAdmin(null);
  };

  const loginStudent = async (identifier: string, password: string, useLga = false) => {
    const res = await api.post<{ student: StudentUser }>('/auth/student/login', {
      identifier,
      ...(useLga ? { lga: password } : { password }),
    });
    setSessionErrors(e => ({ ...e, student: false }));
    setStudent(res.student);
  };

  const registerStudent: AuthContextValue['registerStudent'] = async (payload) => {
    const res = await api.post<{ student: StudentUser }>('/auth/student/register', payload);
    setSessionErrors(e => ({ ...e, student: false }));
    setStudent(res.student);
  };

  const logoutStudent = async () => {
    try {
      await api.post('/auth/student/logout');
    } catch {
      /* ignore */
    }
    setStudent(null);
  };

  const refreshStudent = async () => {
    try {
      const res = await api.get<{ student: StudentUser }>('/auth/student/me');
      setStudent(res.student);
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) setStudent(null);
    }
  };

  const value = useMemo<AuthContextValue>(
    () => ({
      admin,
      student,
      loading,
      sessionErrors,
      loginAdmin,
      logoutAdmin,
      loginStudent,
      registerStudent,
      logoutStudent,
      refreshStudent,
    }),
    [admin, student, loading, sessionErrors],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
