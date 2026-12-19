import React, { useEffect, useState } from 'react';
import { ArrowRight, Eye, EyeOff } from 'lucide-react';
import { useApp } from '../services/store';
import { btn, Field, inputCls, Notice } from '../components/ui';
import { RoleAvatar } from '../components/RoleAvatar';
import { PublicFooter, PublicHeader, PublicView } from './LandingPage';

export const LoginPage: React.FC<{ onNavigate: (v: PublicView) => void }> = ({ onNavigate }) => {
  const { login, quickLogin, failedAttempts, lockedUntil, settings } = useApp();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPwd, setShowPwd] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [nowTick, setNowTick] = useState(Date.now());

  useEffect(() => {
    if (!lockedUntil) return;
    const t = window.setInterval(() => setNowTick(Date.now()), 500);
    return () => window.clearInterval(t);
  }, [lockedUntil]);

  const isLocked = Boolean(lockedUntil && nowTick < lockedUntil);
  const remainingSecs = isLocked ? Math.max(0, Math.ceil((lockedUntil! - nowTick) / 1000)) : 0;
  const attemptsLeft = settings.max_login_attempts - failedAttempts;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!username.trim() || !password) {
      setError('Enter your username and password.');
      return;
    }
    const res = login(username, password);
    setError(res.ok ? null : res.error ?? 'Sign-in failed.');
  };

  const field = `${inputCls} py-2 text-sm`;

  return (
    <div className="flex min-h-screen flex-col bg-[#0b0c0e] text-zinc-200">
      <PublicHeader onNavigate={onNavigate} current="login" />

      <main className="flex flex-1 items-center justify-center px-6 py-16">
        <div className="w-full max-w-[360px]">
          <h1 className="text-xl font-semibold text-zinc-50">Sign in to Sentinel</h1>
          <p className="mt-1.5 text-sm text-zinc-500">Enter the credentials issued by your administrator.</p>

          <form onSubmit={handleSubmit} className="mt-8 space-y-4" noValidate>
            <Field label="Username or email" htmlFor="username">
              <input
                id="username"
                autoComplete="username"
                autoFocus
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                disabled={isLocked}
                className={field}
              />
            </Field>

            <Field label="Password" htmlFor="password">
              <div className="relative">
                <input
                  id="password"
                  type={showPwd ? 'text' : 'password'}
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  disabled={isLocked}
                  className={`${field} pr-10`}
                />
                <button
                  type="button"
                  onClick={() => setShowPwd((v) => !v)}
                  aria-label={showPwd ? 'Hide password' : 'Show password'}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-zinc-500 hover:text-zinc-300"
                >
                  {showPwd ? <EyeOff className="h-4 w-4" strokeWidth={1.75} /> : <Eye className="h-4 w-4" strokeWidth={1.75} />}
                </button>
              </div>
            </Field>

            {isLocked ? (
              <Notice tone="error">
                Too many failed attempts. Sign-in is locked for {remainingSecs}s.
              </Notice>
            ) : error ? (
              <Notice tone="error">
                {error}
                {failedAttempts > 0 && attemptsLeft > 0 && (
                  <span className="block text-red-400/70">
                    {attemptsLeft} attempt{attemptsLeft === 1 ? '' : 's'} left before a temporary lockout.
                  </span>
                )}
              </Notice>
            ) : null}

            <button type="submit" disabled={isLocked} className={`${btn.primary} w-full py-2 text-sm`}>
              Sign in
            </button>
          </form>

          <p className="mt-6 text-sm text-zinc-500">
            Don’t have an account?{' '}
            <button onClick={() => onNavigate('register')} className="text-zinc-200 underline-offset-4 hover:underline">
              Request access
            </button>
          </p>

          {/* Demo accounts */}
          <div className="mt-10 rounded-lg border border-zinc-800 p-4">
            <div className="text-xs font-medium text-zinc-300">Demo accounts</div>
            <p className="mt-1 text-[11px] text-zinc-500">
              This prototype runs on sample data. Use these to explore each role.
            </p>
            <div className="mt-3 divide-y divide-zinc-800/80 border-t border-zinc-800/80">
              {[
                { role: 'administrator' as const, label: 'Administrator', hint: 'admin · full access' },
                { role: 'analyst' as const, label: 'Security Analyst', hint: 'analyst · investigation only' },
              ].map((d) => (
                <button
                  key={d.role}
                  type="button"
                  onClick={() => quickLogin(d.role)}
                  className="group flex w-full items-center justify-between py-2.5 text-left"
                >
                  <span className="flex items-center gap-3">
                    <RoleAvatar role={d.role} size="sm" />
                    <span>
                      <span className="block text-sm text-zinc-200">{d.label}</span>
                      <span className="block font-mono text-[11px] text-zinc-600">{d.hint}</span>
                    </span>
                  </span>
                  <ArrowRight className="h-4 w-4 text-zinc-600 group-hover:text-zinc-300" strokeWidth={1.75} />
                </button>
              ))}
            </div>
          </div>
        </div>
      </main>

      <PublicFooter />
    </div>
  );
};
