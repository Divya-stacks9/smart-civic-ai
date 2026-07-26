import { Link } from 'react-router-dom';
import { Landmark, Mail, MapPin, Phone } from 'lucide-react';
import { Logo } from '@/components/Logo';

const sections = [
  {
    title: 'Platform',
    links: [
      { label: 'Features', href: '/#features' },
      { label: 'How It Works', href: '/#how-it-works' },
      { label: 'Statistics', href: '/#statistics' },
      { label: 'FAQ', href: '/#faq' },
    ],
  },
  {
    title: 'Account',
    links: [
      { label: 'Sign in', href: '/login' },
      { label: 'Register', href: '/register' },
      { label: 'Authority login', href: '/login?role=authority' },
      { label: 'Reset password', href: '/forgot-password' },
    ],
  },
  {
    title: 'Resources',
    links: [
      { label: 'Citizen guide', href: '/#how-it-works' },
      { label: 'Authority portal', href: '/login?role=authority' },
      { label: 'Privacy', href: '/#about' },
      { label: 'Terms', href: '/#about' },
    ],
  },
];

export function PublicFooter() {
  return (
    <footer className="relative border-t border-border/60 bg-slate-50/80 dark:bg-slate-950/60">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-5">
          <div className="lg:col-span-2">
            <Logo />
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-muted-foreground">
              Smart Civic AI bridges citizens and local authorities with an
              intelligent platform for civic engagement, transparent reporting,
              and faster public service delivery.
            </p>
            <div className="mt-5 space-y-2 text-sm text-muted-foreground">
              <div className="flex items-center gap-2">
                <Mail className="h-4 w-4 text-blue-500" />
                <span>hello@smartcivic.ai</span>
              </div>
              <div className="flex items-center gap-2">
                <Phone className="h-4 w-4 text-emerald-500" />
                <span>+1 (800) 555-0199</span>
              </div>
              <div className="flex items-center gap-2">
                <MapPin className="h-4 w-4 text-blue-500" />
                <span>Civic Center Plaza, Suite 400</span>
              </div>
            </div>
          </div>

          {sections.map((section) => (
            <div key={section.title}>
              <h4 className="text-sm font-semibold text-foreground">{section.title}</h4>
              <ul className="mt-4 space-y-2.5">
                {section.links.map((link) => (
                  <li key={link.label}>
                    <Link
                      to={link.href}
                      className="text-sm text-muted-foreground transition-colors hover:text-foreground"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-border/60 pt-6 sm:flex-row">
          <p className="text-xs text-muted-foreground">
            © {new Date().getFullYear()} Smart Civic AI. All rights reserved.
          </p>
          <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <Landmark className="h-3.5 w-3.5 text-blue-500" />
            <span>Built for transparent, responsive governance.</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
