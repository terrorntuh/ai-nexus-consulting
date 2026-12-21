'use client';

import { useChat } from '@ai-sdk/react';
import { useState } from 'react';
import { Bot } from 'lucide-react';

export function AskNex() {
  const { messages, sendMessage, setMessages, status, error, clearError } = useChat();
  const [question, setQuestion] = useState('');
  const busy = status === 'submitted' || status === 'streaming';
  const answer = messages.find(m => m.role === 'assistant')?.parts.map(p => p.type === 'text' ? p.text : '').join('');
  function ask(text: string) {
    if (busy || !text.trim()) return;
    clearError();
    setMessages([]);
    setQuestion('');
    void sendMessage({ text: text.trim() });
  }

  return (
    <section id="nex" aria-labelledby="nex-title" className="bg-white px-5 pb-14 pt-6 text-[#102437]">
      <div className="mx-auto max-w-3xl rounded-2xl border border-[#102437]/15 bg-[#fffdf8] p-5 sm:p-8">
        <div className="flex items-center gap-3">
          <Bot aria-hidden className="size-10 shrink-0 rounded-xl bg-[#f2b705] p-2" />
          <h2 id="nex-title" className="text-xl font-bold sm:text-2xl">Ask NEX which package fits</h2>
        </div>
        <p className="my-4 text-sm leading-6">Google AI answers one question at a time. Keep private details out. For a confirmed quote, <a className="font-semibold underline" href="#contact">ask our team</a>.</p>
        <div className="flex flex-wrap gap-2">
          {['What does R3,500 cover?', 'How do I track quotes?', 'Can I automate bookings?'].map(q =>
            <button key={q} disabled={busy} onClick={() => ask(q)} className="rounded-full border border-[#102437]/30 bg-white px-3 py-2 text-sm hover:border-[#13a76b]">{q}</button>)}
        </div>
        <div aria-live="polite" className="break-words text-sm leading-6">
          {messages[0]?.role === 'user' && <p className="mt-5 font-bold">{messages[0].parts.map(p => p.type === 'text' ? p.text : '').join('')}</p>}
          {error || (!busy && messages.length > 0 && !answer) ? <p>NEX is unavailable. <a href="#contact" className="underline">Send your question to the team</a>.</p> :
            <p className="whitespace-pre-line">{answer || (busy ? 'NEX is thinking…' : '')}</p>}
        </div>
        <form className="mt-5 flex flex-wrap gap-2" onSubmit={e => { e.preventDefault(); ask(question); }}>
          <input aria-label="Question for NEX" value={question} onChange={e => setQuestion(e.target.value)} maxLength={600} required placeholder="What do you need to build?" className="min-w-0 flex-[1_1_14rem] rounded-lg border border-[#102437]/25 bg-white p-3" />
          <button type="submit" disabled={busy || !question.trim()} className="rounded-lg bg-[#102437] px-5 py-3 font-semibold text-white disabled:opacity-60">Ask NEX</button>
        </form>
      </div>
    </section>
  );
}
