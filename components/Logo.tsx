import Image from 'next/image';
import Link from 'next/link';

export function Logo({ dark = false, href = '/' }: { dark?: boolean; href?: string }) {
  return (
    <Link href={href} className="flex items-center gap-2.5" aria-label="ContextKeeper home">
      <Image src="/logo.png" alt="" width={36} height={36} priority className="h-9 w-9" />
      <span className={`text-[22px] font-semibold tracking-[-0.04em] ${dark ? 'text-white' : 'text-dark'}`}>ContextKeeper</span>
    </Link>
  );
}
