import { createContext, useContext, useState, useEffect, type ReactNode } from 'react';

export type UserRole = 'admin' | 'member';

export interface AuthUser {
  role: UserRole;
  account: string;
  name: string;
  position: string;
}

interface AuthContextValue {
  user: AuthUser | null;
  login: (role: UserRole, account: string, password: string) => boolean;
  logout: () => void;
}

const STORAGE_KEY = '__police_auth_user';

const ACCOUNTS: Record<UserRole, { account: string; password: string; name: string; position: string }> = {
  admin: { account: '111', password: '111', name: '张建国', position: '值班警长' },
  member: { account: '123456', password: '123456', name: '李卫东', position: '一级警员' },
};

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) setUser(JSON.parse(raw));
    } catch {}
  }, []);

  const login = (role: UserRole, account: string, password: string): boolean => {
    const cred = ACCOUNTS[role];
    if (!cred || cred.account !== account || cred.password !== password) return false;
    const u: AuthUser = { role, account, name: cred.name, position: cred.position };
    setUser(u);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(u));
    return true;
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem(STORAGE_KEY);
  };

  return <AuthContext.Provider value={{ user, login, logout }}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
