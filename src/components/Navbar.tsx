'use client';

import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Menu, X } from 'lucide-react';
import Link from 'next/link';
import { BrandLogo } from '@/components/BrandLogo';
import { createClient } from '@/utils/supabase/client';

const navLinks = [
  { label: 'Services', href: '/#services' },
  { label: 'Try a demo', href: '/#approach' },
  { label: 'Pricing', href: '/#pricing' },
];

export function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [user, setUser] = useState<unknown>(null);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 12);
    handleScroll();
    window.addEventListener('scroll', handleScroll);

    if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) {
      return () => window.removeEventListener('scroll', handleScroll);
    }

    const supabase = createClient();
    supabase.auth.getUser().then(({ data }) => {
      if (data?.user) setUser(data.user);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user || null);
    });

    return () => {
      window.removeEventListener('scroll', handleScroll);
      subscription.unsubscribe();
    };
  }, []);

  useEffect(() => {
    if (!mobileOpen) return;
    const close = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setMobileOpen(false);
        document.querySelector<HTMLButtonElement>('#nx-toggle')?.focus();
      }
    };
    const large = window.matchMedia('(min-width: 1024px)');
    const reset = () => setMobileOpen(false);
    large.addEventListener('change', reset);
    window.addEventListener('keydown', close);
    return () => {
      large.removeEventListener('change', reset);
      window.removeEventListener('keydown', close);
    };
  }, [mobileOpen]);

  return (
    <>
      <nav
        className={`fixed top-0 z-50 w-full transition-all duration-300 ${
          scrolled
            ? 'border-b border-ink/10 bg-paper/88 py-3 shadow-sm backdrop-blur-xl'
            : 'bg-transparent py-5'
        }`}
      >
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6">
          <Link href="/" onClick={() => setMobileOpen(false)} className="flex items-center text-ink" aria-label="AI Nexus Consulting home">
            <BrandLogo className="brand-logo-nav" />
          </Link>

          <div className="hidden items-center gap-1 lg:flex">
            {navLinks.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="rounded-md px-3 py-2 text-sm font-semibold text-ink/64 transition-colors hover:bg-ink/5 hover:text-ink"
              >
                {link.label}
              </a>
            ))}
          </div>

          <div className="hidden items-center gap-3 lg:flex">
             {!!user && <Link href="/portal" onClick={() => setMobileOpen(false)} className="p-3 font-bold text-ink">My portal</Link>}
            <Link
              href="/#contact"
              className="rounded-md bg-ink px-4 py-3 text-sm font-bold text-white transition-colors hover:bg-blueprint"
            >
              Start a project
            </Link>
          </div>

          <button
            type="button" id="nx-toggle"
            className="rounded-md p-3 text-ink lg:hidden"
            onClick={() => setMobileOpen((open) => !open)}
            aria-expanded={mobileOpen}
            aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </nav>

      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            onBlur={(event) => { if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget) && event.relatedTarget.id !== "nx-toggle") setMobileOpen(false); }}
            className="fixed inset-0 z-40 overflow-y-auto bg-paper px-6 pb-8 pt-24 backdrop-blur-xl lg:hidden"
          >
            <div className="flex flex-col gap-2">
              {navLinks.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileOpen(false)}
                  className="border-b border-ink/10 py-4 text-2xl font-semibold text-ink"
                >
                  {link.label}
                </a>
              ))}
               {!!user && <Link href="/portal" onClick={() => setMobileOpen(false)} className="p-3 font-bold text-ink">My portal</Link>}
              <Link
                href="/#contact"
                onClick={() => setMobileOpen(false)}
                className="mt-6 rounded-md bg-ink px-5 py-4 text-center text-base font-bold text-white"
              >
                Start a project
              </Link>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
