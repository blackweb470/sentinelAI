import React, { useState } from 'react';
import { CheckCircle2 } from 'lucide-react';
import { UserRole } from '../types';
import { useApp } from '../services/store';
import { btn, Field, inputCls, Notice, Segmented } from '../components/ui';
import { PublicFooter, PublicHeader, PublicView } from './LandingPage';

export const RegisterPage: React.FC<{ onNavigate: (v: PublicView) => void }> = ({ onNavigate }) => {
  const { submitAccessRequest } = useApp();
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [username, setUsername] = useState('');
  const [role, setRole] = useState<UserRole>('analyst');
  const [reason, setReason] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const res = submitAccessRequest({
      full_name: fullName,
      email,
      username,
      requested_role: role,
      reason,
    });
    if (res.ok) {
      setSubmitted(true);
      setError(null);
    } else setError(res.error ?? 'Could not submit request.');
  };

  const field = `${inputCls} py-2 text-sm`;

  return (
    <div className="flex min-h-screen flex-col bg-[#0b0c0e] text-zinc-200">
      <PublicHeader onNavigate={onNavigate} current="register" />

      <main className="flex flex-1 items-center justify-center px-6 py-16">
        <div className="w-full max-w-[400px]">
          {submitted ? (
            <div>
              <CheckCircle2 className="h-6 w-6 text-emerald-400" strokeWidth={1.75} />
              <h1 className="mt-4 text-xl font-semibold text-zinc-50">Request sent</h1>
              <p className="mt-2 text-sm leading-relaxed text-zinc-500">
                An administrator will review your request for <span className="text-zinc-300">@{username.trim().toLowerCase()}</span>.
                Once it’s approved you can sign in with your username.
              </p>
              <button onClick={() => onNavigate('login')} className={`${btn.primary} mt-8 w-full py-2 text-sm`}>
                Go to sign in
              </button>
            </div>
          ) : (
            <>
              <h1 className="text-xl font-semibold text-zinc-50">Request access</h1>
              <p className="mt-1.5 text-sm leading-relaxed text-zinc-500">
                Accounts are approved by an administrator. Tell us who you are and what you need access for.
              </p>

              <form onSubmit={handleSubmit} className="mt-8 space-y-4" noValidate>
                <Field label="Full name" htmlFor="fullName">
                  <input id="fullName" autoFocus value={fullName} onChange={(e) => setFullName(e.target.value)} className={field} />
                </Field>
                <Field label="Email" htmlFor="email">
                  <input id="email" type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} className={field} />
                </Field>
                <Field label="Preferred username" htmlFor="username" hint="Lowercase letters, numbers and dots.">
                  <input
                    id="username"
                    value={username}
                    onChange={(e) => setUsername(e.target.value.replace(/[^a-zA-Z0-9.]/g, ''))}
                    className={field}
                  />
                </Field>
                <Field label="Role requested">
                  <Segmented<UserRole>
                    value={role}
                    onChange={setRole}
                    options={[
                      { value: 'analyst', label: 'Security Analyst' },
                      { value: 'administrator', label: 'Administrator' },
                    ]}
                  />
                </Field>
                <Field label="Reason for access" htmlFor="reason" hint="Optional, but helps the administrator decide.">
                  <textarea
                    id="reason"
                    rows={3}
                    value={reason}
                    onChange={(e) => setReason(e.target.value)}
                    className={`${field} resize-none`}
                  />
                </Field>

                {error && <Notice tone="error">{error}</Notice>}

                <button type="submit" className={`${btn.primary} w-full py-2 text-sm`}>
                  Submit request
                </button>
              </form>

              <p className="mt-6 text-sm text-zinc-500">
                Already have an account?{' '}
                <button onClick={() => onNavigate('login')} className="text-zinc-200 underline-offset-4 hover:underline">
                  Sign in
                </button>
              </p>
            </>
          )}
        </div>
      </main>

      <PublicFooter />
    </div>
  );
};
