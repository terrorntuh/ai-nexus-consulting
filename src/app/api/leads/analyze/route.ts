import { NextResponse } from 'next/server';
import { hasAdminAccess } from '@/lib/admin-access';
import { analyseLead } from '@/lib/lead-analysis';

export async function POST(req: Request) {
    if (!(await hasAdminAccess())) return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    const body = await req.json().catch(() => null);
    if (typeof body?.id !== 'string' || !body.id.trim()) {
        return NextResponse.json({ error: 'Enquiry ID required.' }, { status: 400 });
    }
    try {
        await analyseLead(body.id);
        return new Response(null, { status: 204 });
    } catch {
        return NextResponse.json({ error: 'Review unavailable.' }, { status: 503 });
    }
}
