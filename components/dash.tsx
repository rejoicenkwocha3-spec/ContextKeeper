export const PageTitle = ({ title, sub, children }: { title: string; sub?: string; children?: React.ReactNode }) => (
  <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
    <div><h1 className="text-[32px] font-medium tracking-[-0.03em]">{title}</h1>{sub && <p className="mt-1 max-w-[640px] text-[16px] text-ink/65">{sub}</p>}</div>{children}
  </div>
);

export function Meter({ label, used, limit }: { label: string; used: number; limit: number }) {
  const pct = Math.min(100, Math.round((used / limit) * 100));
  return (
    <div className="card p-5">
      <div className="flex items-baseline justify-between"><span className="label !mb-0">{label}</span><span className="font-mono text-[12px] text-mute">{pct}%</span></div>
      <p className="mt-3 text-[28px] font-medium tracking-tight">{used.toLocaleString()}<span className="text-[16px] font-normal text-mute"> / {limit.toLocaleString()}</span></p>
      <div className="mt-3 h-1.5 bg-line" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100} aria-label={label}><div className={`h-full ${pct >= 90 ? 'bg-coral' : 'bg-lav-600'}`} style={{ width: `${pct}%` }} /></div>
    </div>
  );
}

export const Stat = ({ label, value }: { label: string; value: React.ReactNode }) => (
  <div className="card p-5"><span className="label !mb-0">{label}</span><p className="mt-3 text-[28px] font-medium tracking-tight">{value}</p></div>
);

export const Empty = ({ children }: { children: React.ReactNode }) => (
  <div className="card dots px-6 py-14 text-center text-[15px] text-ink/65">{children}</div>
);
