import { SectionHeading } from '@/components/SectionHeading';

export function AboutSection() {
  return (
    <section id="about" className="relative py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid items-center gap-12 lg:grid-cols-2">
          <div>
            <SectionHeading
              eyebrow="About"
              align="left"
              title={<>Built to make civic engagement <span className="text-gradient">effortless</span></>}
              description="Smart Civic AI is a unified platform where residents raise concerns, track their resolution, and engage with local authorities — powered by AI that triages, routes, and surfaces the issues that matter most."
            />
            <ul className="mt-8 space-y-4">
              {[
                'One place to file, follow, and resolve civic complaints.',
                'AI categorizes and routes reports to the right department automatically.',
                'Authorities get a real-time dashboard of priorities and progress.',
                'Citizens get transparency — every report has a status and a timeline.',
              ].map((point) => (
                <li key={point} className="flex items-start gap-3">
                  <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-gradient-to-r from-blue-500 to-emerald-500" />
                  <span className="text-sm leading-relaxed text-foreground/80">{point}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="relative">
            <div className="glass-card animate-float p-8">
              <div className="space-y-5">
                {[
                  { label: 'Citizen reports', value: 78, color: 'from-blue-500 to-blue-400' },
                  { label: 'In progress', value: 54, color: 'from-emerald-500 to-emerald-400' },
                  { label: 'Resolved', value: 89, color: 'from-blue-600 to-emerald-500' },
                ].map((bar) => (
                  <div key={bar.label}>
                    <div className="mb-1.5 flex items-center justify-between text-sm">
                      <span className="font-medium text-foreground/80">{bar.label}</span>
                      <span className="text-muted-foreground">{bar.value}%</span>
                    </div>
                    <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-200/70 dark:bg-slate-700/70">
                      <div
                        className={`h-full rounded-full bg-gradient-to-r ${bar.color}`}
                        style={{ width: `${bar.value}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
              <div className="mt-6 rounded-xl bg-gradient-to-br from-blue-50 to-emerald-50 p-4 text-center dark:from-slate-800 dark:to-slate-800/50">
                <p className="text-3xl font-bold text-gradient">3.1x</p>
                <p className="mt-1 text-xs text-muted-foreground">faster resolution vs. phone-based reporting</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
