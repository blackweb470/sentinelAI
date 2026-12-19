import React from 'react';
import {
  ArrowRight,
  ClipboardCheck,
  FileSearch,
  ScrollText,
  SlidersHorizontal,
  Upload,
  Users,
} from 'lucide-react';
import { btn } from '../components/ui';
import { BrandLogo } from '../components/BrandLogo';

export type PublicView = 'landing' | 'login' | 'register';

export const PublicHeader: React.FC<{ onNavigate: (v: PublicView) => void; current: PublicView }> = ({
  onNavigate,
  current,
}) => (
  <header className="border-b border-zinc-900">
    <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-6">
      <button onClick={() => onNavigate('landing')} className="focus:outline-none">
        <BrandLogo />
      </button>
      <nav className="flex items-center gap-2">
        {current !== 'login' && (
          <button onClick={() => onNavigate('login')} className={btn.ghost}>
            Sign in
          </button>
        )}
        {current !== 'register' && (
          <button onClick={() => onNavigate('register')} className={btn.secondary}>
            Request access
          </button>
        )}
      </nav>
    </div>
  </header>
);

export const PublicFooter: React.FC = () => (
  <footer className="border-t border-zinc-900">
    <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-6 text-[11px] text-zinc-600">
      <span>Igbinedion University, Okada · Department of Computer Science</span>
      <span className="hidden sm:inline">Final-year project prototype</span>
    </div>
  </footer>
);

const STEPS = [
  {
    n: '01',
    title: 'Import event data',
    body: 'An administrator uploads a CSV of recorded network events or replays a stored dataset to simulate live traffic.',
  },
  {
    n: '02',
    title: 'Score every event',
    body: 'A trained Random Forest model classifies each event, assigns a risk score from 0 to 1, and records the features behind it.',
  },
  {
    n: '03',
    title: 'Review and respond',
    body: 'Analysts investigate alerts and propose actions. Nothing is blocked until an administrator approves it, and every action can be reverted.',
  },
];

const FEATURES = [
  { icon: Upload, title: 'CSV import and replay', body: 'Validated uploads with type, size and column checks. Replay at 1×, 2× or 5×.' },
  { icon: FileSearch, title: 'Explainable scores', body: 'Each alert shows the top features that pushed its risk score up or down.' },
  { icon: SlidersHorizontal, title: 'Adjustable thresholds', body: 'Tune alert and high-risk cut-offs to balance missed attacks against false alarms.' },
  { icon: ClipboardCheck, title: 'Approval before action', body: 'Response actions wait in a queue for an administrator. Simulation mode is on by default.' },
  { icon: Users, title: 'Role-based access', body: 'Administrators and analysts see only what their role allows. No public sign-up.' },
  { icon: ScrollText, title: 'Full audit trail', body: 'Sign-ins, imports, status changes and approvals are written to an append-only log.' },
];

export const LandingPage: React.FC<{ onNavigate: (v: PublicView) => void }> = ({ onNavigate }) => (
  <div className="flex min-h-screen flex-col bg-[#0b0c0e] text-zinc-200">
    <PublicHeader onNavigate={onNavigate} current="landing" />

    <main className="flex-1">
      {/* Hero */}
      <section className="mx-auto max-w-6xl px-6 pb-16 pt-20">
        <p className="text-xs font-medium text-zinc-500">AI-assisted threat detection for the web</p>
        <h1 className="mt-4 max-w-2xl text-4xl font-semibold leading-[1.15] tracking-tight text-zinc-50">
          Find suspicious network activity, understand why it was flagged, and respond safely.
        </h1>
        <p className="mt-5 max-w-xl text-[15px] leading-relaxed text-zinc-400">
          Sentinel scores imported network events with a machine-learning model, turns risky ones into
          alerts your team can investigate, and keeps every response behind administrator approval.
        </p>
        <div className="mt-8 flex flex-wrap items-center gap-3">
          <button onClick={() => onNavigate('login')} className={`${btn.primary} px-4 py-2 text-sm`}>
            Sign in <ArrowRight className="h-4 w-4" strokeWidth={1.75} />
          </button>
          <button onClick={() => onNavigate('register')} className={`${btn.secondary} px-4 py-2 text-sm`}>
            Request access
          </button>
        </div>

        {/* Product preview */}
        <div className="mt-14 overflow-hidden rounded-lg border border-zinc-800 bg-[#111317]">
          <div className="flex h-9 items-center gap-1.5 border-b border-zinc-800 px-4">
            <span className="h-2 w-2 rounded-full bg-zinc-700" />
            <span className="h-2 w-2 rounded-full bg-zinc-700" />
            <span className="h-2 w-2 rounded-full bg-zinc-700" />
            <span className="ml-3 text-[11px] text-zinc-600">Overview</span>
          </div>
          <div className="grid grid-cols-2 divide-zinc-800 border-b border-zinc-800 sm:grid-cols-4 sm:divide-x">
            {[
              ['Events scored', '1,284'],
              ['Open alerts', '7'],
              ['High & critical', '4'],
              ['Awaiting approval', '2'],
            ].map(([l, v]) => (
              <div key={l} className="px-5 py-4">
                <div className="text-[11px] text-zinc-500">{l}</div>
                <div className="mt-1 text-xl font-semibold tabular-nums text-zinc-100">{v}</div>
              </div>
            ))}
          </div>
          <table className="w-full text-left text-xs">
            <tbody className="divide-y divide-zinc-800/70">
              {[
                ['bg-red-500', 'Critical', 'DoS', '192.168.56.104', '0.96'],
                ['bg-orange-500', 'High', 'Exploits', '192.168.56.118', '0.91'],
                ['bg-amber-400', 'Medium', 'Reconnaissance', '192.168.56.145', '0.74'],
              ].map(([dot, sev, cat, ip, score]) => (
                <tr key={ip}>
                  <td className="px-5 py-2.5">
                    <span className="inline-flex items-center gap-1.5 text-zinc-300">
                      <span className={`h-1.5 w-1.5 rounded-full ${dot}`} />
                      {sev}
                    </span>
                  </td>
                  <td className="px-3 py-2.5 text-zinc-300">{cat}</td>
                  <td className="px-3 py-2.5 font-mono text-[11px] text-zinc-500">{ip}</td>
                  <td className="px-5 py-2.5 text-right tabular-nums text-zinc-300">{score}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* How it works */}
      <section className="border-t border-zinc-900">
        <div className="mx-auto max-w-6xl px-6 py-16">
          <h2 className="text-lg font-semibold text-zinc-100">How it works</h2>
          <div className="mt-8 grid gap-8 md:grid-cols-3">
            {STEPS.map((s) => (
              <div key={s.n}>
                <div className="font-mono text-xs text-zinc-600">{s.n}</div>
                <h3 className="mt-2 text-sm font-medium text-zinc-100">{s.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-zinc-500">{s.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="border-t border-zinc-900">
        <div className="mx-auto max-w-6xl px-6 py-16">
          <h2 className="text-lg font-semibold text-zinc-100">What’s included</h2>
          <div className="mt-8 grid gap-px overflow-hidden rounded-lg border border-zinc-800 bg-zinc-800 sm:grid-cols-2 lg:grid-cols-3">
            {FEATURES.map((f) => {
              const Icon = f.icon;
              return (
                <div key={f.title} className="bg-[#0b0c0e] p-6">
                  <Icon className="h-5 w-5 text-zinc-400" strokeWidth={1.5} />
                  <h3 className="mt-4 text-sm font-medium text-zinc-100">{f.title}</h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-zinc-500">{f.body}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Scope */}
      <section className="border-t border-zinc-900">
        <div className="mx-auto grid max-w-6xl gap-8 px-6 py-16 md:grid-cols-2">
          <div>
            <h2 className="text-lg font-semibold text-zinc-100">Built to be safe by default</h2>
            <p className="mt-3 text-sm leading-relaxed text-zinc-500">
              Sentinel runs entirely in the browser and works on imported or replayed data. It does not
              intercept live traffic or change production systems.
            </p>
          </div>
          <ul className="space-y-3 text-sm text-zinc-400">
            {[
              'Blocks apply only to test sources in an isolated lab',
              'Every block has an expiry time and can be reverted',
              'Simulation mode records what would have been blocked',
              'Only administrators can create accounts or approve actions',
            ].map((t) => (
              <li key={t} className="flex gap-3">
                <span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-zinc-500" />
                {t}
              </li>
            ))}
          </ul>
        </div>
      </section>
    </main>

    <PublicFooter />
  </div>
);
