import { analyseLead } from '@/lib/lead-analysis';
import { after, NextResponse } from 'next/server';
import { createServerClient } from '@/lib/supabase';

export async function POST(req: Request) {
    const body = await req.json().catch(() => null);
    const clean = (value: unknown) => typeof value === 'string' ? value.trim() : '';
    const name = clean(body?.name);
    const email = clean(body?.email);
    const company = clean(body?.company);
    const message = clean(body?.message);

    if (!name || !message || name.length > 150 || company.length > 200 || email.length > 254 || message.length > 4000 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        return NextResponse.json(
            { error: 'Enter your name, a valid email address and a message.' },
            { status: 400 }
        );
    }

    try {
        const supabase = createServerClient();

        if (!supabase) {
            return NextResponse.json({ error: 'Enquiries are temporarily unavailable.' }, { status: 503 });
        }

        const { data, error } = await supabase
            .from('leads')
            .insert({ name, email, company, message, source: 'contact_form' })
            .select('id')
            .single();

        if (error || !data?.id) {
            return NextResponse.json({ error: 'Failed to save lead.' }, { status: 500 });
        }

        after(async () => {
            try {
                await analyseLead(data.id);
            } catch {
                console.error('Enquiry saved but follow-up failed.');
            }
        });
        return NextResponse.json({ success: true, id: data.id });
    } catch {
        return NextResponse.json({ error: 'Failed to save lead.' }, { status: 500 });
    }
}

export async function GET() {
    return NextResponse.json({ error: 'Lead listing is restricted to admin workflows.' }, { status: 405 });
}
