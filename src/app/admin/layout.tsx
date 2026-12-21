import { hasAdminAccess } from '@/lib/admin-access';
import { redirect } from 'next/navigation';

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
    if (!(await hasAdminAccess())) redirect('/portal/login');
    return children;
}
