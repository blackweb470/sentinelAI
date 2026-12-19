import React, { useState } from 'react';
import { UserPlus } from 'lucide-react';
import { UserRole } from '../types';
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
  trHover,
} from '../components/ui';

export const UserManagementPage: React.FC = () => {
  const {
    users,
    currentUser,
    createUser,
    toggleUserActive,
    changeUserRole,
    accessRequests,
    approveAccessRequest,
    declineAccessRequest,
  } = useApp();

  const [showForm, setShowForm] = useState(false);
  const [username, setUsername] = useState('');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [role, setRole] = useState<UserRole>('analyst');
  const [created, setCreated] = useState<string | null>(null);
  const [reqRoles, setReqRoles] = useState<Record<string, UserRole>>({});

  const pending = accessRequests.filter((r) => r.status === 'pending');
  const reviewed = accessRequests.filter((r) => r.status !== 'pending');

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!username.trim() || !fullName.trim() || !email.trim()) return;
    createUser(username, fullName, email, role);
    setCreated(`Account @${username.trim().toLowerCase()} created.`);
    setUsername('');
    setFullName('');
    setEmail('');
    setShowForm(false);
    window.setTimeout(() => setCreated(null), 4000);
  };

  return (
    <div className="space-y-5">
      {/* Access requests */}
      <Panel
        flush
        title={`Access requests · ${pending.length} pending`}
        description="Submitted from the public Request access page"
      >
        {pending.length === 0 ? (
          <EmptyState>No pending requests.</EmptyState>
        ) : (
          <ul className="divide-y divide-zinc-800/60">
            {pending.map((r) => (
              <li key={r.id} className="flex flex-wrap items-center justify-between gap-4 px-4 py-3.5">
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-x-2 text-xs">
                    <span className="font-medium text-zinc-100">{r.full_name}</span>
                    <span className="font-mono text-[11px] text-zinc-500">@{r.username}</span>
                    <span className="text-zinc-600">·</span>
                    <span className="text-zinc-500">{r.email}</span>
                    <span className="text-zinc-600">·</span>
                    <span className="text-zinc-500">{timeAgo(r.created_at)}</span>
                  </div>
                  {r.reason && <p className="mt-1 text-xs text-zinc-400">{r.reason}</p>}
                </div>
                <div className="flex items-center gap-2">
                  <select
                    value={reqRoles[r.id] ?? r.requested_role}
                    onChange={(e) => setReqRoles((p) => ({ ...p, [r.id]: e.target.value as UserRole }))}
                    className={`${inputCls} w-auto`}
                    aria-label="Role to grant"
                  >
                    <option value="analyst">Analyst</option>
                    <option value="administrator">Administrator</option>
                  </select>
                  <button onClick={() => declineAccessRequest(r.id)} className={btn.secondary}>
                    Decline
                  </button>
                  <button onClick={() => approveAccessRequest(r.id, reqRoles[r.id] ?? r.requested_role)} className={btn.primary}>
                    Approve
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
        {reviewed.length > 0 && (
          <div className="border-t border-zinc-800/80 px-4 py-2.5 text-[11px] text-zinc-500">
            Recently reviewed:{' '}
            {reviewed.slice(0, 4).map((r, i) => (
              <span key={r.id}>
                {i > 0 && ', '}@{r.username} ({r.status})
              </span>
            ))}
          </div>
        )}
      </Panel>

      {/* Accounts */}
      <Panel
        flush
        title={`Accounts · ${users.length}`}
        action={
          <button onClick={() => setShowForm((v) => !v)} className={showForm ? btn.ghost : btn.secondary}>
            {showForm ? 'Cancel' : (
              <>
                <UserPlus className="h-3.5 w-3.5" strokeWidth={1.75} /> New account
              </>
            )}
          </button>
        }
      >
        {created && <Notice tone="success" className="m-4 mb-0">{created}</Notice>}
        {showForm && (
          <form onSubmit={submit} className="grid grid-cols-1 items-end gap-3 border-b border-zinc-800/80 p-4 md:grid-cols-12">
            <Field label="Full name" className="md:col-span-3">
              <input value={fullName} onChange={(e) => setFullName(e.target.value)} className={inputCls} autoFocus />
            </Field>
            <Field label="Email" className="md:col-span-3">
              <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} className={inputCls} />
            </Field>
            <Field label="Username" className="md:col-span-2">
              <input value={username} onChange={(e) => setUsername(e.target.value)} className={inputCls} />
            </Field>
            <Field label="Role" className="md:col-span-2">
              <select value={role} onChange={(e) => setRole(e.target.value as UserRole)} className={inputCls}>
                <option value="analyst">Analyst</option>
                <option value="administrator">Administrator</option>
              </select>
            </Field>
            <button
              type="submit"
              disabled={!username.trim() || !fullName.trim() || !email.trim()}
              className={`${btn.primary} md:col-span-2`}
            >
              Create account
            </button>
          </form>
        )}
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className={theadRow}>
                <th className={th}>Name</th>
                <th className={th}>Email</th>
                <th className={th}>Role</th>
                <th className={th}>Status</th>
                <th className={th}>Last sign-in</th>
                <th className={th} />
              </tr>
            </thead>
            <tbody className={tbody}>
              {users.map((u) => {
                const isSelf = u.id === currentUser?.id;
                return (
                  <tr key={u.id} className={trHover}>
                    <td className={td}>
                      <div className="text-zinc-100">
                        {u.full_name}
                        {isSelf && <span className="ml-2 text-[11px] text-zinc-500">(you)</span>}
                      </div>
                      <div className="font-mono text-[11px] text-zinc-600">@{u.username}</div>
                    </td>
                    <td className={`${td} text-zinc-400`}>{u.email}</td>
                    <td className={td}>
                      {isSelf ? (
                        <span className="text-zinc-400">{u.role === 'administrator' ? 'Administrator' : 'Analyst'}</span>
                      ) : (
                        <select
                          value={u.role}
                          onChange={(e) => changeUserRole(u.id, e.target.value as UserRole)}
                          className={`${inputCls} w-auto py-1`}
                          aria-label={`Role for ${u.username}`}
                        >
                          <option value="analyst">Analyst</option>
                          <option value="administrator">Administrator</option>
                        </select>
                      )}
                    </td>
                    <td className={td}>
                      <span className="inline-flex items-center gap-1.5">
                        <span className={`h-1.5 w-1.5 rounded-full ${u.is_active ? 'bg-emerald-500' : 'bg-zinc-600'}`} />
                        {u.is_active ? 'Active' : 'Disabled'}
                      </span>
                    </td>
                    <td className={`${td} whitespace-nowrap text-zinc-500`}>
                      {u.last_login ? timeAgo(u.last_login) : 'Never'}
                    </td>
                    <td className={`${td} text-right`}>
                      {!isSelf && (
                        <button
                          onClick={() => toggleUserActive(u.id)}
                          className={u.is_active ? btn.ghost : btn.secondary}
                        >
                          {u.is_active ? 'Disable' : 'Enable'}
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </Panel>
    </div>
  );
};
