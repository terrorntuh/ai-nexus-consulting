import { PortalPassword } from '@/components/PortalPassword';
import Link from 'next/link';
import { Shield } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Navbar } from '@/components/Navbar';

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const { error } = await searchParams;

  return (
    <main className="min-h-screen bg-paper text-ink">
      <Navbar />

      <section className="mx-auto grid min-h-screen max-w-7xl items-center gap-12 px-6 pb-20 pt-32 lg:grid-cols-[0.9fr_1.1fr]">
        <div className="max-w-xl">
          <p className="text-xs font-black uppercase tracking-[0.18em] text-coral">Client Portal</p>
          <h1 className="mt-4 text-5xl font-semibold leading-none md:text-7xl">
            Your project workspace.
          </h1>
          <p className="mt-6 text-lg leading-8 text-ink/64">
            Sign in with your invitation email to view your project files.
          </p>
        </div>

        <div className="mx-auto w-full max-w-md rounded-md border border-ink/12 bg-white p-6 shadow-2xl shadow-ink/8">
          <div className="mb-7 flex items-center gap-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-full border border-blueprint/15 bg-blueprint/8">
              <Shield className="h-6 w-6 text-blueprint" />
            </div>
            <div>
              <h2 className="text-2xl font-semibold text-ink">AI Nexus sign-in</h2>
              <p className="mt-1 text-sm text-ink/54">Invitation-only access.</p>
            </div>
          </div>

          {error && (
            <div className="mb-5 rounded-md border border-red-500/20 bg-red-500/8 p-3 text-sm font-semibold text-red-700">
              {error}
            </div>
          )}

          <form action="/auth/login" method="post" className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="email" className="text-xs font-black uppercase tracking-[0.16em] text-ink/50">
                Business Email
              </Label>
              <Input
                id="email"
                name="email"
                type="email"
                required
                placeholder="exec@company.com"
                className="h-12 rounded-md border-ink/12 bg-paper text-ink placeholder:text-ink/34"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="password" className="text-xs font-black uppercase tracking-[0.16em] text-ink/50">
                Password
              </Label>
              <Input
                id="password"
                name="password"
                type="password"
                required
                placeholder="Password"
                className="h-12 rounded-md border-ink/12 bg-paper text-ink placeholder:text-ink/34"
              />
            </div>

            <Button type="submit" className="h-12 w-full rounded-md bg-ink font-bold text-white hover:bg-blueprint">
              Sign in
            </Button>
          </form>

          <PortalPassword reset />

          <p className="mt-6 text-center text-xs leading-6 text-ink/48">
            Need access?{' '}
            <Link href="/#contact" className="font-bold text-blueprint hover:underline">
              Contact the AI Nexus team
            </Link>
            .
          </p>
        </div>
      </section>
    </main>
  );
}
