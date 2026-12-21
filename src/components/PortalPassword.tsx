'use client';

import { useState, type FormEvent } from 'react';
import { createClient } from '@/utils/supabase/client';

export function PortalPassword({ reset = false }: { reset?: boolean }) {
    const [busy, setBusy] = useState(false);
    const [message, setMessage] = useState('');
    async function submit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        if (busy) return;
        const form = event.currentTarget;
        const fields = new FormData(form);
        setBusy(true);
        setMessage('');
        try {
            const client = createClient();
            if (reset) {
                const { error } = await client.auth.resetPasswordForEmail(String(fields.get('email')).trim(), {
                    redirectTo: window.location.origin + '/auth/callback',
                });
                if (error) throw error;
                setMessage('If your account is registered, open the email on this browser and choose Set password in the portal.');
            } else {
                const password = String(fields.get('password'));
                if (password !== fields.get('confirm')) {
                    setMessage('The passwords must match.');
                    return;
                }
                const { error } = await client.auth.updateUser({ password });
                if (error) throw error;
                setMessage('Password saved. Use it next time you sign in.');
            }
            form.reset();
        } catch {
            setMessage(reset ? 'We could not request a link. Try again later or email Sales.' : 'Password not saved. Request a fresh link or try a different password.');
        } finally {
            setBusy(false);
        }
    }
    const input = 'mt-1 block w-full rounded-md border border-slate-300 bg-white p-3 text-ink';
    return (
        <details className="my-4 w-full text-sm">
            <summary className="cursor-pointer font-semibold underline">{reset ? 'Set or reset your password' : 'Set password'}</summary>
            <form onSubmit={submit} className="mt-3 grid gap-3">
                {reset ? <label>Account email<input className={input} type="email" name="email" autoComplete="email" required /></label> : <>
                    <label>New password (12 or more characters)<input className={input} type="password" name="password" autoComplete="new-password" minLength={12} required /></label>
                    <label>Confirm password<input className={input} type="password" name="confirm" autoComplete="new-password" minLength={12} required /></label>
                </>}
                <button className="rounded-md bg-blue-700 p-3 font-bold text-white" disabled={busy}>{busy ? 'Please wait…' : reset ? 'Email a secure link' : 'Save password'}</button>
                <p role="status">{message}</p>
            </form>
        </details>
    );
}
