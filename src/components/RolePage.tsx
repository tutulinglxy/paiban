import type { ReactNode } from 'react';
import { useAuth } from '@/hooks/use-auth';

interface RolePageProps {
  admin: ReactNode;
  member: ReactNode;
}

export default function RolePage({ admin, member }: RolePageProps) {
  const { user } = useAuth();
  if (user?.role === 'admin') return <>{admin}</>;
  return <>{member}</>;
}
