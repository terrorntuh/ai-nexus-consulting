import 'server-only';
import { createClient } from '@/utils/supabase/server';

export async function hasAdminAccess(): Promise<boolean> {
    try {
        const client = await createClient();
        const { data: { user }, error } = await client.auth.getUser();
        return !error && user?.app_metadata?.ai_nexus_admin === true;
    } catch {
        return false;
    }
}
