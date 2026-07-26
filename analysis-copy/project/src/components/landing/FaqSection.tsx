import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';
import { SectionHeading } from '@/components/SectionHeading';

const faqs = [
  {
    q: 'Is Smart Civic AI free for citizens?',
    a: 'Yes. Reporting concerns and tracking their status is completely free for residents. Municipalities license the authority-side tools.',
  },
  {
    q: 'How does AI help route my report?',
    a: 'When you submit a report, Smart Civic AI analyzes the text and category, predicts the responsible department, assigns a priority, and routes it — usually within seconds.',
  },
  {
    q: 'Can I track the status of my report?',
    a: 'Absolutely. Every report has a live status timeline visible in your dashboard, and you receive notifications at each stage until it is resolved.',
  },
  {
    q: 'Is my personal information safe?',
    a: 'Yes. We use row-level security on every record, meaning only you and the assigned authority can see the data tied to your account.',
  },
  {
    q: 'How do authorities get access?',
    a: 'Municipalities request an authority account. Once approved, officials log in through the authority portal to manage their department queue.',
  },
  {
    q: 'What kinds of issues can I report?',
    a: 'Potholes, street lighting, sanitation, graffiti, noise, water leaks, public safety concerns, and more — any civic issue your municipality supports.',
  },
];

export function FaqSection() {
  return (
    <section id="faq" className="relative py-24">
      <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
        <SectionHeading
          eyebrow="FAQ"
          title={<>Questions, <span className="text-gradient">answered</span></>}
          description="Everything you need to know about reporting civic concerns and using Smart Civic AI."
        />
        <div className="mt-12">
          <Accordion type="single" collapsible className="glass-card divide-y divide-border/60 px-6">
            {faqs.map((faq, i) => (
              <AccordionItem key={faq.q} value={`item-${i}`} className="border-b-0">
                <AccordionTrigger className="text-left text-base font-semibold hover:no-underline">
                  {faq.q}
                </AccordionTrigger>
                <AccordionContent className="text-sm leading-relaxed text-muted-foreground">
                  {faq.a}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </div>
      </div>
    </section>
  );
}
