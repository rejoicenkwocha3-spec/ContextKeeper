import Link from 'next/link';
import { ArrowRight } from 'lucide-react';

export const Eyebrow = ({ children, light = false }: { children: React.ReactNode; light?: boolean }) => (
  <p className={`eyebrow text-center ${light ? '!text-white/70' : ''}`}>[ {children} ]</p>
);

export function Section({ children, dark = false, className = '', id }: { children: React.ReactNode; dark?: boolean; className?: string; id?: string }) {
  return (
    <section id={id} className={`border-b ${dark ? 'dots-dark border-white/10 bg-dark text-white' : 'border-line'} ${className}`}>
      <div className={`frame ${dark ? '!border-white/10' : ''}`}>{children}</div>
    </section>
  );
}

export const Heading = ({ eyebrow, title, sub, light = false }: { eyebrow?: string; title: React.ReactNode; sub?: React.ReactNode; light?: boolean }) => (
  <div className="mx-auto max-w-[900px] px-5 text-center sm:px-8">
    {eyebrow && <Eyebrow light={light}>{eyebrow}</Eyebrow>}
    <h2 className="h2 mt-5">{title}</h2>
    {sub && <p className={`lead mx-auto mt-5 max-w-[680px] ${light ? '!text-white/65' : ''}`}>{sub}</p>}
  </div>
);

export const CtaLink = ({ href, children }: { href: string; children: React.ReactNode }) => (
  <Link href={href} className="group inline-flex items-center gap-2 text-[17px] font-medium hover:text-lav-600">
    {children}<ArrowRight size={17} className="transition-transform group-hover:translate-x-1" />
  </Link>
);

export function CtaBand({ title = 'Start building with ContextKeeper', sub = 'Give every call durable, scoped memory without replaying the full history.' }: { title?: string; sub?: string }) {
  return (
    <Section className="bg-white">
      <div className="dots relative px-5 py-20 text-center sm:px-8 sm:py-28">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(203,178,255,.45),transparent_62%)]" />
        <div className="relative">
          <h2 className="h2 mx-auto max-w-[800px]">{title}</h2>
          <p className="lead mx-auto mt-5 max-w-[560px]">{sub}</p>
          <div className="mt-9 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Link href="/signup" className="btn btn-dark">Get started</Link>
            <Link href="/login" className="btn btn-light">Sign in</Link>
          </div>
        </div>
      </div>
    </Section>
  );
}

export function PageHero({ eyebrow, title, sub, children }: { eyebrow: string; title: React.ReactNode; sub?: React.ReactNode; children?: React.ReactNode }) {
  return (
    <section className="border-b border-line bg-white">
      <div className="frame dots relative overflow-hidden px-5 py-20 text-center sm:px-8 sm:py-28">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_60%_70%_at_50%_40%,rgba(203,178,255,.45),transparent_70%)]" />
        <div className="relative mx-auto max-w-[900px]">
          <p className="eyebrow">[ {eyebrow} ]</p>
          <h1 className="h1 mt-6 !text-[40px] sm:!text-[60px]">{title}</h1>
          {sub && <p className="lead mx-auto mt-6 max-w-[640px]">{sub}</p>}
          {children && <div className="mt-9 flex flex-col items-center justify-center gap-3 sm:flex-row">{children}</div>}
        </div>
      </div>
    </section>
  );
}

export function Prose({ children }: { children: React.ReactNode }) {
  return <div className="mx-auto max-w-[760px] px-5 py-16 text-[17px] leading-[1.75] text-ink/80 sm:px-8 sm:py-24 [&_h2]:mb-3 [&_h2]:mt-12 [&_h2]:text-[26px] [&_h2]:font-medium [&_h2]:tracking-tight [&_h2]:text-ink [&_li]:mt-2 [&_p]:mt-4 [&_ul]:mt-4 [&_ul]:list-disc [&_ul]:pl-6 [&_a]:text-lav-600 [&_a]:underline">{children}</div>;
}
