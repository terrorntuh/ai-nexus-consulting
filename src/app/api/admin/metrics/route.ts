import { hasAdminAccess } from '@/lib/admin-access';
import { NextResponse } from 'next/server';
import { createServerClient } from '@/lib/supabase';

export async function GET(request: Request) {
    if (!(await hasAdminAccess())) {
        return NextResponse.json({ error: 'Administrator access required.' }, { status: 403 });
    }
    const supabase = createServerClient();
    if (!supabase) return NextResponse.json({ error: 'Database unavailable.' }, { status: 503 });

    try {
        // ─── Token Usage (fault-tolerant) ─── //
        let totalTokens = 0;
        let rateLimitHits = 0;
        const hourlyTokens = Array(24).fill(0);

        try {
            const { data: tokenData } = await supabase
                .from('usage_logs')
                .select('tokens_used');
            totalTokens = tokenData?.reduce((sum, r) => sum + (r.tokens_used || 0), 0) || 0;

            const { count } = await supabase
                .from('usage_logs')
                .select('*', { count: 'exact', head: true });
            rateLimitHits = count || 0;

            const oneDayAgo = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();
            const { data: hourlyData } = await supabase
                .from('usage_logs')
                .select('tokens_used, created_at')
                .gte('created_at', oneDayAgo)
                .order('created_at', { ascending: true });

            hourlyData?.forEach((row) => {
                const hour = new Date(row.created_at).getHours();
                hourlyTokens[hour] += row.tokens_used || 0;
            });
        } catch {
            console.warn('[METRICS] usage_logs unavailable, using defaults');
        }

        const page = Math.max(0, Math.min(100000, parseInt(new URL(request.url).searchParams.get('page') || '0', 10) || 0));
        const { data, count, error: leadError } = await supabase
            .from('leads')
            .select('id, name, email, company, message, status, score, analysis, draft_reply, created_at', { count: 'exact' })
            .order('created_at', { ascending: false })
            .order('id', { ascending: false })
            .range(page * 10, page * 10 + 9);
        if (leadError) return NextResponse.json({ error: 'Enquiries unavailable.' }, { status: 503 });
        const leadCount = count ?? 0;
        const recentLeads = data ?? [];

        const apiSpend = (totalTokens / 1_000_000) * 0.075;

        return NextResponse.json({
            totalTokens,
            apiSpend: Math.round(apiSpend * 100) / 100,
            leadCount,
            rateLimitHits,
            hourlyTokens,
            recentLeads,
        }, { headers: { 'Cache-Control': 'private, no-store' } });
    } catch {
        return NextResponse.json({ error: 'Dashboard unavailable.' }, { status: 503 });
    }
}
