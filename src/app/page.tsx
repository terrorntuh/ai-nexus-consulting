'use client';

import { AskNex } from '@/components/AskNex';
import { Footer } from '@/components/Footer';
import { Navbar } from '@/components/Navbar';
import { PricingSection } from '@/components/PricingSection';
import Image from 'next/image';
import { ArrowRight, ArrowDown, CalendarCheck, Globe, Workflow, ChartColumn } from 'lucide-react';
import { useState } from 'react';

const choices = [
  { icon: Globe, title: 'I need a website', text: 'Show your services, prices and areas covered. Give customers a clear way to ask for a quote.' },
  { icon: Workflow, title: 'I need to track enquiries', text: 'Collect job details in one place, route requests and review AI-assisted draft replies before sending.' },
  { icon: ChartColumn, title: 'I need a custom tool', text: 'Connect booking calendars, build a client portal or turn scattered spreadsheets into a dashboard.' },
];

export default function Home() {
  const [crew, setCrew] = useState(true);
  const [slot, setSlot] = useState('10:00');
  const conflict = crew && slot === '10:00';
  return (
    <main className="min-h-screen overflow-x-hidden bg-background text-foreground">
      <Navbar />
      <section className="nx-hero" aria-labelledby="hero-title">
        <div>
          <p className="nx-location">Johannesburg, South Africa</p>
          <h1 id="hero-title">Websites that <em>get to work.</em></h1>
          <p className="nx-intro">Give customers a simple way to request a quote, book a service or track a job. We build websites, custom apps and AI tools for South African businesses.</p>
          <div className="nx-actions">
            <a href="#contact">Start a project <ArrowRight size={19} aria-hidden="true" /></a>
            <a href="#pricing">See pricing <ArrowDown size={17} aria-hidden="true" /></a>
          </div>
          <p className="nx-price">Starter websites from <strong>R3,500</strong> once-off</p>
        </div>
        <Image src="/nex-studio.webp" width={1402} height={1122} unoptimized priority alt="NEX, our robot mascot, checking off a task at a laptop" />
      </section>


      <section id="services" className="section-shell bg-white">
        <div className="section-heading">
          <p>Services</p>
          <h2>What brings you here?</h2>
        </div>
        <div id="fit" className="case-grid">
          {choices.map(item => <article key={item.title} className="case-card">
            <item.icon className="text-blueprint" aria-hidden="true" />
            <h3>{item.title}</h3><p>{item.text}</p>
          </article>)}
        </div>
      </section>
      <section id="approach" className="section-shell bg-ink text-white">
        <div className="grid items-center gap-8 lg:grid-cols-2">
          <div id="process" className="section-heading !m-0 !text-left">
            <p>Try a demo</p>
            <h2>The studio is free. Is the camera operator?</h2>
            <span className="!text-white/85">A room and a camera operator have separate diaries. Change the time or the crew to see how one booking form can check both.</span>
          </div>
          <div className="rounded-2xl bg-paper p-5 text-ink sm:p-8">
            <h3 className="flex items-center gap-3 text-xl font-bold"><CalendarCheck aria-hidden="true"/>Studio hire</h3>
            <p className="my-3 text-sm">Fictional example · One-hour sessions · SAST</p>
            <fieldset><legend className="mb-2 font-semibold">Start time</legend>
              <div className="flex gap-2">{['10:00','11:00'].map(time=>
                <button key={time} type="button" aria-pressed={slot===time} onClick={()=>setSlot(time)} className="min-h-12 flex-1 rounded-lg border border-ink/50 font-bold aria-pressed:bg-ink aria-pressed:text-white">{time}</button>)}</div>
            </fieldset>
            <label className="my-2 flex min-h-12 items-center gap-3"><input type="checkbox" className="size-5 accent-blueprint" checked={crew} onChange={e=>setCrew(e.target.checked)}/>Include camera operator</label>
            <output aria-live="polite" className={'block rounded-lg p-4 font-semibold '+(conflict?'bg-orange-100':'bg-emerald-100')}>
              {conflict?'Room free, operator busy. Both are free at 11:00.':(crew?'Room and operator':'Room only')+' available at '+slot+'.'}
            </output>
            <p className="mt-3 text-sm">Demo only. Nothing is reserved.</p>
          </div>
        </div>
      </section>
      <PricingSection />
      <AskNex />
      <Footer />
    </main>
  );
}
