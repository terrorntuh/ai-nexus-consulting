'use client';

import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { AlertCircle, ArrowUpRight, Mail, CheckCircle, Send } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

export function ContactForm() {
  const [form, setForm] = useState({ name: '', email: '', company: '', message: '' });
  const [status, setStatus] = useState<'idle' | 'sending' | 'success' | 'error'>('idle');

  const [error, setError] = useState('');
  const fallback = 'We couldn’t confirm receipt. Please retry or email sales@ainexusconsulting.co.za.';

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (status === 'sending') return;

    setStatus('sending');
    try {
      const res = await fetch('/api/leads', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });

      const result = await res.json();
      if (!res.ok || result?.success !== true || !result.id || result.id === 'local-fallback') {
        setError(res.status === 400 ? 'Enter your name, a valid email address and a message.' : fallback);
        setStatus('error');
        return;
      }

      setStatus('success');
      setForm({ name: '', email: '', company: '', message: '' });
    } catch {
      setError(fallback);
      setStatus('error');
    }
  };

  return (
    <div id="contact" className="bg-ink text-white">
      <div className="mx-auto grid max-w-7xl gap-10 px-6 py-20 lg:grid-cols-[0.9fr_1.1fr]">
        <div>
          <p className="text-xs font-black uppercase tracking-[0.18em] text-coral">Start here</p>
          <h2 className="mt-4 max-w-xl text-4xl font-semibold leading-none md:text-6xl">
            What would you like to build?
          </h2>
          <p className="mt-6 max-w-lg text-base leading-8 text-white/62">
            Tell us what you need and how you handle it today. If you’d prefer a call, include a time that suits you.
          </p>
          <a
            href="mailto:sales@ainexusconsulting.co.za?subject=AI%20Nexus%20project%20call"
            className="mt-8 inline-flex items-center gap-2 text-sm font-bold text-coral transition-colors hover:text-white"
          >
            <Mail className="h-4 w-4" />
            Request a call by email
            <ArrowUpRight className="h-4 w-4" />
          </a>
        </div>

        <form onChange={() => setStatus('idle')} onSubmit={handleSubmit} className="rounded-md border border-white/12 bg-white/[0.055] p-5 md:p-7">
          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              placeholder="Name *"
              disabled={status === 'sending'}
              name="name"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="h-12 rounded-md border-white/12 bg-white/8 text-white placeholder:text-white/36"
              required
            />
            <Input
              type="email"
              placeholder="Email *"
              disabled={status === 'sending'}
              name="email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              className="h-12 rounded-md border-white/12 bg-white/8 text-white placeholder:text-white/36"
              required
            />
          </div>
          <Input
            placeholder="Company"
            disabled={status === 'sending'}
            name="company"
            value={form.company}
            onChange={(e) => setForm({ ...form, company: e.target.value })}
            className="mt-4 h-12 rounded-md border-white/12 bg-white/8 text-white placeholder:text-white/36"
          />
          <textarea
            maxLength={4000}
            aria-label="Project details"
            placeholder="Tell us about the website, app, lead flow, consulting, or workflow you need. *"
            disabled={status === 'sending'}
            name="message"
            value={form.message}
            onChange={(e) => setForm({ ...form, message: e.target.value })}
            rows={6}
            required
            className="mt-4 w-full resize-none rounded-md border border-white/12 bg-white/8 px-3 py-3 text-sm text-white outline-none transition-colors placeholder:text-white/36 focus:border-coral"
          />

          <p className="mt-3 text-sm text-white/80">We save your enquiry and may use Google AI to help draft a reply for human review. Leave out confidential information.</p>
          <div className="mt-5 flex flex-col gap-4 sm:flex-row sm:items-center">
            <Button
              type="submit"
              disabled={status === 'sending'}
              className="h-12 rounded-md bg-coral px-6 font-bold text-ink hover:bg-white"
            >
              {status === 'sending' ? (
                'Sending...'
              ) : (
                <>
                  <Send className="mr-2 h-4 w-4" />
                  Send request
                </>
              )}
            </Button>

            <div aria-live="polite" className="min-w-0 break-words">
              <AnimatePresence>
              {status === 'success' && (
                <motion.div
                  initial={{ opacity: 0, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  className="flex items-center gap-2 text-sm font-semibold text-mint"
                >
                  <CheckCircle className="h-4 w-4" />
                  Thanks, we received your enquiry.
                </motion.div>
              )}
              {status === 'error' && (
                <motion.div
                  initial={{ opacity: 0, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  className="flex items-center gap-2 text-sm font-semibold text-red-300"
                >
                  <AlertCircle className="h-4 w-4" />
                  {error}
                </motion.div>
              )}
              </AnimatePresence>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
