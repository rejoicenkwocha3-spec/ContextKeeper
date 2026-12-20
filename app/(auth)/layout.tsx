import Link from 'next/link';
import { Logo } from '@/components/Logo';

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="grid min-h-screen lg:grid-cols-[1fr_1.1fr]">
      <div className="flex flex-col px-5 py-8 sm:px-12">
        <Logo />
        <div className="flex flex-1 items-center justify-center py-12">{children}</div>
        <Link href="/" className="font-mono text-[12px] uppercase text-mute hover:text-ink">← Back to site</Link>
      </div>
      <aside className="dots-dark relative hidden flex-col justify-end overflow-hidden bg-dark p-14 text-white lg:flex">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_30%_20%,rgba(133,75,255,.45),transparent_60%)]" />
        <div className="relative"><p className="eyebrow !text-white/60">[ CONTEXTKEEPER ]</p><p className="mt-5 max-w-[460px] text-[38px] font-medium leading-[1.1] tracking-[-0.035em]">Give your AI agent a memory for every user.</p></div>
      </aside>
    </div>
  );
}
