import Link from 'next/link';
import { Logo } from './Logo';
import { USE_CASES } from '@/lib/site';

const col = (title: string, links: [string, string][]) => (
  <div>
    <h4 className="eyebrow mb-4 !text-white/50">{title}</h4>
    <ul className="space-y-2.5">{links.map(([l, h]) => <li key={h}><Link href={h} className="text-[15px] text-white/80 transition-colors hover:text-lav-300">{l}</Link></li>)}</ul>
  </div>
);

export function Footer() {
  return (
    <footer className="bg-dark text-white">
      <div className="frame !border-white/10 px-5 py-14 sm:px-8 sm:py-20">
        <div className="grid gap-12 lg:grid-cols-[1.4fr_repeat(4,1fr)]">
          <div>
            <Logo dark />
            <p className="mt-5 max-w-[280px] text-[15px] leading-relaxed text-white/60">The memory layer for AI agents. Scoped per user, kept current, and returned in small, relevant pieces.</p>
          </div>
          {col('Product', [['How it works', '/how-it-works'], ['Guide', '/guide'], ['Integrations', '/integrations'], ['Pricing', '/pricing']])}
          {col('Developers', [['Docs', '/docs'], ['Quickstart', '/docs#quickstart'], ['API reference', '/docs#api'], ['Dashboard', '/dashboard']])}
          {col('Use cases', USE_CASES.map((u) => [u.name, `/use-cases/${u.slug}`] as [string, string]))}
          {col('Company', [['About us', '/about'], ['Contact us', '/contact'], ['Pricing', '/pricing']])}
        </div>
        <div className="mt-14 flex flex-col gap-3 border-t border-white/10 pt-6 font-mono text-[12px] text-white/50 sm:flex-row sm:justify-between">
          <span>© {new Date().getFullYear()} ContextKeeper</span>
          <span className="flex gap-6"><Link href="/privacy" className="hover:text-white">Privacy policy</Link><Link href="/terms" className="hover:text-white">Terms of service</Link></span>
        </div>
      </div>
    </footer>
  );
}
