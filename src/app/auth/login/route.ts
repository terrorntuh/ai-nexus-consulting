import { NextResponse } from 'next/server';
import { createClient } from '@/utils/supabase/server';

export async function POST(request: Request) {
    const requestUrl = new URL(request.url);
    const formData = await request.formData();
    const email = String(formData.get('email'));
    const password = String(formData.get('password'));
    const supabase = await createClient();

    const { error } = await supabase.auth.signInWithPassword({
        email,
        password,
    });

    if (error) {
        return NextResponse.redirect(`${requestUrl.origin}/portal/login?error=Unable%20to%20sign%20in.%20Please%20check%20your%20details.`, {
            status: 303,
        });
    }

    return NextResponse.redirect(`${requestUrl.origin}/portal`, {
        status: 303,
    });
}
