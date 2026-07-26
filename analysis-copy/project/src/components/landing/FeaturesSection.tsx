import {
  MessageSquareText,
  BrainCircuit,
  MapPin,
  Bell,
  ShieldCheck,
  BarChart3,
} from 'lucide-react';
import { SectionHeading } from '@/components/SectionHeading';

const features = [
  {
    icon: MessageSquareText,
    title: 'Effortless reporting',
    description: 'File a civic concern in under a minute with photos, location, and category — from any device.',
  },
  {
    icon: BrainCircuit,
    title: 'AI-powered triage',
    description: 'Smart Civic AI categorizes, prioritizes, and routes each report to the correct department automatically.',
  },
  {
    icon: MapPin,
    title: 'Location-aware',
    description: 'Geotagged reports map issues precisely, so crews arrive at the right place the first time.',
  },
  {
    icon: Bell,
    title: 'Real-time updates',
    description: 'Citizens and authorities get instant notifications at every status change — no more black boxes.',
  },
  {
    icon: ShieldCheck,
    title: 'Transparent & secure',
    description: 'Every report has a public timeline. Personal data stays protected with row-level security.',
  },
  {
    icon: BarChart3,
    title: 'Authority analytics',
    description: 'Dashboards reveal trends, hotspots, and department performance so leaders can act on data.',
  },
];

export function FeaturesSection() {
  return (
    <section id="features" className="relative py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeading
          eyebrow="Features"
          title={<>Everything you need for <span className="text-gradient">modern civic engagement</span></>}
          description="A complete toolkit that empowers residents to be heard and authorities to respond — fast, fair, and transparent."
        />

        <div className="mt-16 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {features.map((f) => (
            <div
              key={f.title}
              className="group glass-card p-6 transition-all duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-blue-500/10"
            >
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br from-blue-500/15 to-emerald-500/15 transition-transform group-hover:scale-110">
                <f.icon className="h-6 w-6 text-blue-600 dark:text-blue-400" />
              </div>
              <h3 className="mt-5 text-lg font-semibold">{f.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{f.description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
