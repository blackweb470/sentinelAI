import React, { useMemo, useState } from 'react';
import { Power } from 'lucide-react';
import { useApp } from '../services/store';
import {
  btn,
  EmptyState,
  Field,
  inputCls,
  Notice,
  Panel,
  tbody,
  td,
  th,
  theadRow,
  timeAgo,
} from '../components/ui';

export const ProfilePage: React.FC = () => {
  const { currentUser, auditLogs, updateProfile, changePassword, logout } = useApp();

  const [fullName, setFullName] = useState(currentUser?.full_name ?? '');
  const [email, setEmail] = useState(currentUser?.email ?? '');
  const [profileMsg, setProfileMsg] = useState<{ tone: 'success' | 'error'; text: string } | null>(null);

  const [currentPwd, setCurrentPwd] = useState('');
  const [newPwd, setNewPwd] = useState('');
  const [confirmPwd, setConfirmPwd] = useState('');
  const [pwdMsg, setPwdMsg] = useState<{ tone: 'success' | 'error'; text: string } | null>(null);

  const myLogs = useMemo(
    () => auditLogs.filter((l) => l.user_id === currentUser?.id).slice(0, 8),
    [auditLogs, currentUser]
  );

  if (!currentUser) return null;

  const initials = currentUser.full_name
    .split(' ')
    .filter((p) => /^[A-Za-z]/.test(p))
    .slice(0, 2)
    .map((p) => p[0])
    .join('')
    .toUpperCase();

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    const res = updateProfile({ full_name: fullName, email });
    setProfileMsg(
      res.ok
        ? { tone: 'success', text: 'Profile details updated.' }
        : { tone: 'error', text: res.error ?? 'Could not update profile.' }
    );
  };

  const handlePassword = (e: React.FormEvent) => {
    e.preventDefault();
    if (newPwd !== confirmPwd) {
      setPwdMsg({ tone: 'error', text: 'New passwords do not match.' });
      return;
    }
    const res = changePassword(currentPwd, newPwd);
    if (res.ok) {
      setCurrentPwd('');
      setNewPwd('');
      setConfirmPwd('');
      setPwdMsg({ tone: 'success', text: 'Password updated and recorded in audit log.' });
    } else {
      setPwdMsg({ tone: 'error', text: res.error ?? 'Could not update password.' });
    }
  };

  const humanize = (a: string) =>
    a.toLowerCase().replace(/_/g, ' ').replace(/^\w/, (c) => c.toUpperCase());

  return (
    <div className="space-y-5">
      {/* Account header */}
      <section className="soc-card flex flex-wrap items-center justify-between gap-4 rounded-lg p-5">
        <div className="flex items-center gap-4">
          <div className="flex h-12 w-12 items-center justify-center rounded-lg border border-zinc-800 bg-zinc-900 text-sm font-semibold text-zinc-100">
            {initials || 'U'}
          </div>
          <div>
            <h2 className="text-base font-semibold text-zinc-50">{currentUser.full_name}</h2>
            <div className="mt-0.5 flex flex-wrap items-center gap-2 text-xs text-zinc-500">
              <span className="font-mono">@{currentUser.username}</span>
              <span>·</span>
              <span>{currentUser.role === 'administrator' ? 'Administrator' : 'Security Analyst'}</span>
              <span>·</span>
              <span className="inline-flex items-center gap-1.5 text-zinc-400">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                Active
              </span>
            </div>
          </div>
        </div>

        <button onClick={logout} className={btn.secondary}>
          <Power className="h-3.5 w-3.5 text-zinc-400" strokeWidth={1.75} />
          Sign out
        </button>
      </section>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        {/* Profile details */}
        <Panel title="Account details" description="Role and username are managed by an administrator">
          <form onSubmit={handleSaveProfile} className="space-y-4">
            <Field label="Full name" htmlFor="prof-name">
              <input
                id="prof-name"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className={inputCls}
              />
            </Field>
            <Field label="Email address" htmlFor="prof-email">
              <input
                id="prof-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className={inputCls}
              />
            </Field>
            <div className="grid grid-cols-2 gap-3">
              <Field label="Username">
                <input value={`@${currentUser.username}`} disabled className={`${inputCls} font-mono`} />
              </Field>
              <Field label="Role">
                <input
                  value={currentUser.role === 'administrator' ? 'Administrator' : 'Security Analyst'}
                  disabled
                  className={inputCls}
                />
              </Field>
            </div>
            {profileMsg && <Notice tone={profileMsg.tone}>{profileMsg.text}</Notice>}
            <div className="flex items-center justify-between pt-1">
              <span className="text-[11px] text-zinc-500">
                Member since {new Date(currentUser.created_at).toLocaleDateString()}
              </span>
              <button type="submit" className={btn.primary}>
                Save changes
              </button>
            </div>
          </form>
        </Panel>

        {/* Security / Password */}
        <Panel title="Password & session" description="All password changes are written to the audit log">
          <form onSubmit={handlePassword} className="space-y-4">
            <Field label="Current password" htmlFor="cur-pwd">
              <input
                id="cur-pwd"
                type="password"
                value={currentPwd}
                onChange={(e) => setCurrentPwd(e.target.value)}
                className={inputCls}
              />
            </Field>
            <Field label="New password" htmlFor="new-pwd" hint="Minimum 8 characters.">
              <input
                id="new-pwd"
                type="password"
                value={newPwd}
                onChange={(e) => setNewPwd(e.target.value)}
                className={inputCls}
              />
            </Field>
            <Field label="Confirm new password" htmlFor="cfm-pwd">
              <input
                id="cfm-pwd"
                type="password"
                value={confirmPwd}
                onChange={(e) => setConfirmPwd(e.target.value)}
                className={inputCls}
              />
            </Field>
            {pwdMsg && <Notice tone={pwdMsg.tone}>{pwdMsg.text}</Notice>}
            <div className="flex items-center justify-between pt-1">
              <span className="text-[11px] text-zinc-500">
                Last sign-in: {currentUser.last_login ? timeAgo(currentUser.last_login) : 'just now'}
              </span>
              <button type="submit" className={btn.secondary}>
                Update password
              </button>
            </div>
          </form>
        </Panel>
      </div>

      {/* Personal Activity */}
      <Panel flush title="Recent activity" description="Latest actions recorded under your account">
        {myLogs.length === 0 ? (
          <EmptyState>No recorded actions yet in this session.</EmptyState>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className={theadRow}>
                  <th className={th}>Time</th>
                  <th className={th}>Action</th>
                  <th className={th}>Object</th>
                </tr>
              </thead>
              <tbody className={tbody}>
                {myLogs.map((l) => (
                  <tr key={l.id}>
                    <td className={`${td} whitespace-nowrap text-zinc-500`}>{timeAgo(l.created_at)}</td>
                    <td className={`${td} text-zinc-200`}>{humanize(l.action)}</td>
                    <td className={`${td} font-mono text-[11px] text-zinc-500`}>
                      {l.object_type}/{l.object_id}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Panel>
    </div>
  );
};
