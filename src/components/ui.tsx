import React from 'react';

/* ---------- Class tokens ---------- */

const btnBase =
  'inline-flex items-center justify-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-40';

export const btn = {
  primary: `${btnBase} bg-zinc-100 text-zinc-900 hover:bg-white`,
  secondary: `${btnBase} border border-zinc-800 bg-zinc-900/40 text-zinc-200 hover:border-zinc-700 hover:bg-zinc-800/60`,
  ghost: `${btnBase} text-zinc-400 hover:bg-zinc-800/50 hover:text-zinc-100`,
  danger: `${btnBase} border border-red-900/70 text-red-300 hover:bg-red-950/40`,
  success: `${btnBase} border border-emerald-900/70 text-emerald-300 hover:bg-emerald-950/40`,
};

export const inputCls =
  'w-full rounded-md border border-zinc-800 bg-[#0b0c0e] px-2.5 py-1.5 text-xs text-zinc-100 placeholder:text-zinc-600 focus:border-zinc-600 focus:outline-none disabled:opacity-50';

export const th = 'px-4 py-2 text-left text-[11px] font-medium text-zinc-500';
export const td = 'px-4 py-2.5 text-xs text-zinc-300';
export const theadRow = 'border-b border-zinc-800/80';
export const tbody = 'divide-y divide-zinc-800/60';
export const trHover = 'transition-colors hover:bg-zinc-900/70';

/* ---------- Components ---------- */

export const Panel: React.FC<{
  title?: string;
  description?: string;
  action?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
  flush?: boolean;
}> = ({ title, description, action, children, className = '', flush }) => (
  <section className={`soc-card rounded-lg ${className}`}>
    {title && (
      <div className="flex min-h-11 items-center justify-between gap-4 border-b border-zinc-800/80 px-4 py-2.5">
        <div className="min-w-0">
          <h2 className="text-[13px] font-medium text-zinc-200">{title}</h2>
          {description && <p className="mt-0.5 text-xs text-zinc-500">{description}</p>}
        </div>
        {action}
      </div>
    )}
    <div className={flush ? '' : 'p-4'}>{children}</div>
  </section>
);

export const Field: React.FC<{
  label: string;
  hint?: string;
  htmlFor?: string;
  children: React.ReactNode;
  className?: string;
}> = ({ label, hint, htmlFor, children, className = '' }) => (
  <div className={className}>
    <label htmlFor={htmlFor} className="mb-1.5 block text-xs font-medium text-zinc-400">
      {label}
    </label>
    {children}
    {hint && <p className="mt-1 text-[11px] text-zinc-600">{hint}</p>}
  </div>
);

export const Notice: React.FC<{
  tone?: 'info' | 'success' | 'error' | 'warning';
  children: React.ReactNode;
  className?: string;
}> = ({ tone = 'info', children, className = '' }) => {
  const tones = {
    info: 'border-zinc-800 bg-zinc-900/50 text-zinc-400',
    success: 'border-emerald-900/60 bg-emerald-950/30 text-emerald-300',
    error: 'border-red-900/60 bg-red-950/30 text-red-300',
    warning: 'border-amber-900/60 bg-amber-950/20 text-amber-300',
  };
  return (
    <div className={`rounded-md border px-3 py-2 text-xs leading-relaxed ${tones[tone]} ${className}`}>
      {children}
    </div>
  );
};

export const EmptyState: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <div className="px-4 py-10 text-center text-xs text-zinc-500">{children}</div>
);

export const Stat: React.FC<{ label: string; value: React.ReactNode; sub?: string }> = ({
  label,
  value,
  sub,
}) => (
  <div className="px-5 py-4">
    <div className="text-xs text-zinc-500">{label}</div>
    <div className="mt-1.5 text-2xl font-semibold tabular-nums text-zinc-50">{value}</div>
    {sub && <div className="mt-0.5 text-xs text-zinc-500">{sub}</div>}
  </div>
);

export const Segmented = <T extends string | number>({
  value,
  options,
  onChange,
}: {
  value: T;
  options: Array<{ value: T; label: string }>;
  onChange: (v: T) => void;
}) => (
  <div className="inline-flex rounded-md border border-zinc-800 p-0.5">
    {options.map((o) => (
      <button
        key={String(o.value)}
        type="button"
        onClick={() => onChange(o.value)}
        className={`rounded px-2.5 py-1 text-xs transition-colors ${
          value === o.value ? 'bg-zinc-800 text-zinc-100' : 'text-zinc-500 hover:text-zinc-300'
        }`}
      >
        {o.label}
      </button>
    ))}
  </div>
);

export const Toggle: React.FC<{ checked: boolean; onChange: () => void; label?: string }> = ({
  checked,
  onChange,
  label,
}) => (
  <button
    type="button"
    role="switch"
    aria-checked={checked}
    aria-label={label}
    onClick={onChange}
    className={`relative inline-flex h-5 w-9 shrink-0 items-center rounded-full transition-colors ${
      checked ? 'bg-zinc-200' : 'bg-zinc-700'
    }`}
  >
    <span
      className={`inline-block h-3.5 w-3.5 rounded-full bg-[#0b0c0e] transition-transform ${
        checked ? 'translate-x-[18px]' : 'translate-x-[3px]'
      }`}
    />
  </button>
);

export const timeAgo = (iso: string) => {
  const diff = Date.now() - new Date(iso).getTime();
  const future = diff < 0;
  const mins = Math.round(Math.abs(diff) / 60000);
  let s: string;
  if (mins < 1) return future ? 'in <1m' : 'just now';
  if (mins < 60) s = `${mins}m`;
  else if (mins < 1440) s = `${Math.floor(mins / 60)}h ${mins % 60}m`;
  else s = `${Math.floor(mins / 1440)}d`;
  return future ? `in ${s}` : `${s} ago`;
};
