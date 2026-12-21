import 'server-only';

export async function sendLeadNotification(_lead: unknown) {
    const url = process.env.SLACK_WEBHOOK_URL;
    if (!url) return;
    const response = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: 'New AI Nexus enquiry. Review it at https://www.ainexusconsulting.co.za/admin' }),
        signal: AbortSignal.timeout(5000),
    });
    if (!response.ok) throw new Error('Alert delivery failed');
}
