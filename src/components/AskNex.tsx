import { Bot } from 'lucide-react';

const questions = [
  {
    question: 'What does R3,500 cover?',
    answer: 'Our Basic Website starts at R3,500 once-off. It includes a one-page or lean starter layout, mobile-friendly service and contact sections, and basic SEO. Ask us for a quote based on your scope.',
  },
  {
    question: 'How do I track quotes?',
    answer: 'The Website + Lead System starts at R8,500 once-off. It can capture quote requests and route them to email, a spreadsheet or a lead tracker so your team knows what needs a follow-up.',
  },
  {
    question: 'Can I automate bookings?',
    answer: 'Yes. The Website + Lead System can capture booking enquiries. If you need live availability, confirmations or a booking portal, tell us how you take bookings today so we can scope it with you.',
  },
];

export function AskNex() {
  return (
    <section id="nex" aria-labelledby="nex-title" className="bg-white px-5 pb-14 pt-6 text-[#102437]">
      <div className="mx-auto max-w-3xl rounded-2xl border border-[#102437]/15 bg-[#fffdf8] p-5 sm:p-8">
        <div className="flex items-center gap-3">
          <Bot aria-hidden="true" className="size-10 shrink-0 rounded-xl bg-[#f2b705] p-2" />
          <h2 id="nex-title" className="text-xl font-bold sm:text-2xl">Ask NEX which package fits</h2>
        </div>
        <p className="my-4 text-sm leading-6">Pick a question to see the answer.</p>
        <div className="grid gap-2">
          {questions.map(({ question, answer }) => (
            <details key={question} name="nex-package" className="rounded-lg border border-[#102437]/25 bg-white">
              <summary className="cursor-pointer rounded-lg px-4 py-3 text-sm font-semibold hover:bg-[#102437]/5 focus-visible:outline-2 focus-visible:outline-offset-2">
                {question}
              </summary>
              <p className="px-4 pb-4 text-sm leading-6">{answer}</p>
            </details>
          ))}
        </div>
        <a href="#contact" className="mt-5 inline-block rounded-lg bg-[#102437] px-4 py-3 text-sm font-semibold text-white hover:bg-[#102437]/90">
          Ask a different question
        </a>
      </div>
    </section>
  );
}
