import { google } from '@ai-sdk/google';
import { streamText, type UIMessage, convertToModelMessages } from 'ai';
import { createServerClient } from '@/lib/supabase';
import crypto from 'crypto';

export const maxDuration = 30;

export async function POST(req: Request) {
    const startTime = Date.now();
    const { messages }: { messages: UIMessage[] } = (await req.json().catch(() => null)) ?? {};

    if (!Array.isArray(messages) || !messages.length || messages.length > 20 ||
        JSON.stringify(messages).length > 24000 ||
        messages.some(m => !m || !['user','assistant'].includes(m.role) || !Array.isArray(m.parts) ||
            m.parts.some(p => p?.type !== 'text' || typeof p.text !== 'string'))) {
        return Response.json({ error: 'Please send a short text question.' }, { status: 400 });
    }
    const modelMessages = await convertToModelMessages(messages);

    const result = await streamText({
        model: google('gemini-2.5-flash'),
        system: `You are NEX, the AI assistant for AI Nexus Consulting in South Africa. Use plain text without Markdown. Basic websites include service information and a contact route. Explain the most relevant option in under 70 words and ask one practical question.
A Basic Website starts at R3,500 once-off. A Website + Lead System starts at R8,500 once-off for up to five core pages. Custom apps and workflow pilots start at R18,000 per pilot. Consulting is scoped individually.
Never promise outcomes, deadlines, discounts or bookings. Never request secrets or identity documents. Do not claim to have submitted anything. For quotes and human help, direct people to the website enquiry form or sales@ainexusconsulting.co.za. Stay on topic.`,
        maxOutputTokens: 300,
        messages: modelMessages,
        onFinish: async ({ usage }) => {
            // Log usage to Supabase
            const supabase = createServerClient();
            if (supabase) {
                const latencyMs = Date.now() - startTime;
                const ipRaw = req.headers.get('x-forwarded-for') || 'unknown';
                const ipHash = crypto.createHash('sha256').update(ipRaw).digest('hex').slice(0, 12);

                try {
                    await supabase.from('usage_logs').insert({
                        endpoint: 'consultant-bot',
                        tokens_used: (usage?.totalTokens) || 0,
                        latency_ms: latencyMs,
                        ip_hash: ipHash,
                    });
                } catch (error) {
                    console.error('Failed to log usage:', error);
                }

            }
        },
    });

    return result.toUIMessageStreamResponse();
}
