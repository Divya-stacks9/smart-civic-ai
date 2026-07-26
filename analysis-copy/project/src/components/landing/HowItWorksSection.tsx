import { PenLine, BrainCircuit, ClipboardCheck, CircleCheck } from 'lucide-react';
import { SectionHeading } from '@/components/SectionHeading';

const steps = [
  {
    icon: PenLine,
    step: '01',
    title: 'Submit a report',
    description: 'Citizens describe an issue, add a photo, and drop a pin on the map — all in one simple form.',
  },
  {
    icon: BrainCircuit,
    step: '02',
    title: 'AI triages & routes',
    description: 'Smart Civic AI categorizes the report, sets priority, and assigns it to the right department instantly.',
  },
  {
    icon: ClipboardCheck,
    step: '03',
    title: 'Authority acts',
    description: 'Officials review the queue, update status, and dispatch teams — with full audit trail.',
  },
  {
    icon: CircleCheck,
    step: '04',
    title: 'Citizen stays informed',
    description: 'The reporter gets real-time updates until the issue is marked resolved and verified.',
  },
];

export function HowItWorksSection() {
  return (
    <section id="how-it-works" className="relative bg-slate-50/60 py-24 dark:bg-slate-900/40">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeading
          eyebrow="How it works"
          title={<>From concern to resolution in <span className="text-gradient">four steps</span></>}
          description="A clear, accountable flow that keeps citizens informed and authorities in control — from the first report to the final fix."
        />

        <div className="relative mt-16">
          <div className="pointer-events-none absolute left-0 right-0 top-12 hidden h-px bg-gradient-to-r from-transparent via-border to-transparent lg:block" />
          <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {steps.map((s) => (
              <div key={s.step} className="relative text-center">
                <div className="mx-auto flex h-24 w-24 items-center justify-center rounded-2xl glass-card">
                  <s.icon className="h-9 w-9 text-blue-600 dark:text-blue-400" />
                </div>
                <span className="mt-4 inline-block text-xs font-bold tracking-widest text-emerald-600">
                  STEP {s.step}
                </span>
                <h3 className="mt-1 text-lg font-semibold">{s.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{s.description}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
