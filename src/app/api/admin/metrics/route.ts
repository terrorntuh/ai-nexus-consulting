import { hasAdminAccess } from '@/lib/admin-access';
import { NextResponse } from 'next/server';
import { createServerClient } from '@/lib/supabase';

export async function GET(request: Request) {
    if (!(await hasAdminAccess())) return NextResponse.json({error:'Administrator access required.'}, {status:403});
    const db = createServerClient();
    if (!db) return NextResponse.json({error:'Database unavailable.'}, {status:503});
    const params = new URL(request.url).searchParams;
    const page = Math.max(0, Math.min(100000, parseInt(params.get('page') || '0', 10) || 0));
    const view = params.get('view') || 'new';
    const now = Date.now();
    const since = (days:number) => new Date(now - days * 86400000).toISOString();
    try {
        const website = () => db.from('leads').select('id', {count:'exact',head:true})
            .eq('source','contact_form').not('email','ilike','%@example.invalid');
        let list = db.from('leads').select('id, name, email, company, message, status, score, analysis, draft_reply, created_at',{count:'exact'});
        if (view !== 'all') list = list.eq('source','contact_form').not('email','ilike','%@example.invalid');
        if (view === 'new' || view === 'older') list = list.eq('status','new');
        if (view === 'older') list = list.lte('created_at',since(1));
        if (view === 'week') list = list.gte('created_at',since(7));
        const [total, fresh, older, week, rows] = await Promise.all([
            website(), website().eq('status','new'), website().eq('status','new').lte('created_at',since(1)),
            website().gte('created_at',since(7)),
            list.order('created_at',{ascending:false}).order('id',{ascending:false}).range(page*10,page*10+9),
        ]);
        if ([total,fresh,older,week,rows].some(r=>r.error || r.count == null) || !rows.data) throw new Error();
        return NextResponse.json({website:total.count,markedNew:fresh.count,older:older.count,week:week.count,
            leadCount:rows.count,recentLeads:rows.data},{headers:{'Cache-Control':'private, no-store'}});
    } catch {
        return NextResponse.json({error:'Enquiries unavailable.'},{status:503});
    }
}
