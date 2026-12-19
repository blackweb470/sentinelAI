import React, { useMemo, useState } from 'react';
import { AlertStatus, ResponseActionType, RiskLevel } from '../types';
import { useApp } from '../services/store';
import { RiskBadge, StatusBadge } from '../components/Badge';
import { btn, EmptyState, Field, inputCls, Notice, Panel, timeAgo } from '../components/ui';

export const AlertsPage: React.FC<{
  globalSearch: string;
  selectedAlertId: string | null;
  onSelectAlert: (id: string) => void;
}> = ({ globalSearch, selectedAlertId, onSelectAlert }) => {
  const {
    alerts,
    events,
    notes,
    users,
    actions,
    updateAlertStatus,
    assignAlert,
    addIncidentNote,
    proposeResponseAction,
  } = useApp();

  const [statusFilter, setStatusFilter] = useState<AlertStatus | 'all'>('all');
  const [riskFilter, setRiskFilter] = useState<RiskLevel | 'all'>('all');
  const [noteText, setNoteText] = useState('');
  const [actionType, setActionType] = useState<ResponseActionType>('block_test_source');
  const [actionReason, setActionReason] = useState('');
  const [toast, setToast] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const q = globalSearch.trim().toLowerCase();
    return alerts.filter((a) => {
      if (statusFilter !== 'all' && a.status !== statusFilter) return false;
      if (riskFilter !== 'all' && a.risk_level !== riskFilter) return false;
      if (q && !`${a.id} ${a.src_ip} ${a.dst_ip} ${a.category} ${a.summary}`.toLowerCase().includes(q))
        return false;
      return true;
    });
  }, [alerts, statusFilter, riskFilter, globalSearch]);

  const active = alerts.find((a) => a.id === selectedAlertId) ?? filtered[0] ?? null;
  const event = active ? events.find((e) => e.id === active.event_id) : null;
  const alertNotes = active ? notes.filter((n) => n.alert_id === active.id) : [];
  const alertActions = active ? actions.filter((a) => a.alert_id === active.id) : [];
  const maxImportance = Math.max(0.01, ...(event?.top_features ?? []).map((f) => f.importance));

  const submitNote = (e: React.FormEvent) => {
    e.preventDefault();
    if (!active || !noteText.trim()) return;
    addIncidentNote(active.id, noteText);
    setNoteText('');
  };

  const submitAction = (e: React.FormEvent) => {
    e.preventDefault();
    if (!active) return;
    proposeResponseAction(
      active.id,
      actionType,
      active.src_ip,
      actionReason ||
        `${actionType === 'flag' ? 'Flag' : 'Block'} ${active.src_ip} after ${active.category} alert (score ${active.risk_score.toFixed(2)}).`
    );
    setActionReason('');
    setToast('Action proposed. It will take effect only after an administrator approves it.');
    window.setTimeout(() => setToast(null), 4000);
  };

  return (
    <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
      {/* List */}
      <Panel
        className="flex flex-col lg:col-span-5"
        flush
        title={`Alerts · ${filtered.length}`}
        action={
          <div className="flex gap-2">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as AlertStatus | 'all')}
              className={`${inputCls} w-auto py-1`}
            >
              <option value="all">All statuses</option>
              <option value="new">New</option>
              <option value="investigating">Investigating</option>
              <option value="resolved">Resolved</option>
              <option value="false_positive">False positive</option>
            </select>
            <select
              value={riskFilter}
              onChange={(e) => setRiskFilter(e.target.value as RiskLevel | 'all')}
              className={`${inputCls} w-auto py-1`}
            >
              <option value="all">All severities</option>
              <option value="critical">Critical</option>
              <option value="high">High</option>
              <option value="medium">Medium</option>
              <option value="low">Low</option>
            </select>
          </div>
        }
      >
        <div className="max-h-[calc(100vh-190px)] divide-y divide-zinc-800/60 overflow-y-auto">
          {filtered.map((a) => {
            const selected = active?.id === a.id;
            return (
              <button
                key={a.id}
                onClick={() => onSelectAlert(a.id)}
                className={`block w-full px-4 py-3 text-left transition-colors ${
                  selected ? 'bg-zinc-800/50' : 'hover:bg-zinc-900/70'
                }`}
              >
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <RiskBadge level={a.risk_level} />
                    <span className="text-xs font-medium text-zinc-100">{a.category}</span>
                  </div>
                  <span className="text-xs tabular-nums text-zinc-300">{a.risk_score.toFixed(2)}</span>
                </div>
                <p className="mt-1 line-clamp-1 text-xs text-zinc-500">{a.summary}</p>
                <div className="mt-2 flex items-center justify-between">
                  <span className="font-mono text-[11px] text-zinc-600">
                    {a.src_ip} · {timeAgo(a.created_at)}
                  </span>
                  <StatusBadge status={a.status} />
                </div>
              </button>
            );
          })}
          {filtered.length === 0 && <EmptyState>No alerts match these filters.</EmptyState>}
        </div>
      </Panel>

      {/* Detail */}
      <div className="space-y-5 lg:col-span-7">
        {!active ? (
          <Panel>
            <EmptyState>Select an alert to see its details.</EmptyState>
          </Panel>
        ) : (
          <>
            <section className="soc-card rounded-lg">
              <div className="flex flex-wrap items-start justify-between gap-4 p-4">
                <div className="min-w-0">
                  <div className="flex items-center gap-3 text-xs text-zinc-500">
                    <span className="font-mono">{active.id}</span>
                    <RiskBadge level={active.risk_level} />
                    <StatusBadge status={active.status} />
                  </div>
                  <h2 className="mt-2 text-base font-semibold text-zinc-50">{active.category} detected</h2>
                  <p className="mt-1 text-xs leading-relaxed text-zinc-400">{active.summary}</p>
                </div>
                <div className="text-right">
                  <div className="text-2xl font-semibold tabular-nums text-zinc-50">
                    {active.risk_score.toFixed(2)}
                  </div>
                  <div className="text-[11px] text-zinc-500">Risk score</div>
                </div>
              </div>

              <dl className="grid grid-cols-2 gap-px border-t border-zinc-800/80 bg-zinc-800/80 text-xs sm:grid-cols-4">
                {[
                  ['Source', active.src_ip],
                  ['Destination', event ? `${active.dst_ip}:${event.dst_port}` : active.dst_ip],
                  ['Protocol', event?.protocol ?? '—'],
                  ['Detected', timeAgo(active.created_at)],
                ].map(([k, v]) => (
                  <div key={k} className="bg-[#111317] px-4 py-2.5">
                    <dt className="text-[11px] text-zinc-500">{k}</dt>
                    <dd className="mt-0.5 font-mono text-[11px] text-zinc-200">{v}</dd>
                  </div>
                ))}
              </dl>

              <div className="grid grid-cols-1 gap-3 border-t border-zinc-800/80 p-4 sm:grid-cols-2">
                <Field label="Status">
                  <select
                    value={active.status}
                    onChange={(e) => updateAlertStatus(active.id, e.target.value as AlertStatus)}
                    className={inputCls}
                  >
                    <option value="new">New</option>
                    <option value="investigating">Investigating</option>
                    <option value="resolved">Resolved</option>
                    <option value="false_positive">False positive</option>
                  </select>
                </Field>
                <Field label="Assigned to">
                  <select
                    value={active.assigned_to ?? ''}
                    onChange={(e) => assignAlert(active.id, e.target.value)}
                    className={inputCls}
                  >
                    <option value="">Unassigned</option>
                    {users
                      .filter((u) => u.is_active)
                      .map((u) => (
                        <option key={u.id} value={u.full_name}>
                          {u.full_name}
                        </option>
                      ))}
                  </select>
                </Field>
              </div>
            </section>

            <Panel
              title="Why it was flagged"
              description="Features with the largest influence on this prediction"
              action={<span className="text-[11px] text-zinc-500">Random Forest</span>}
            >
              <div className="space-y-3">
                {(event?.top_features ?? []).map((f) => (
                  <div key={f.feature} className="grid grid-cols-12 items-center gap-3 text-xs">
                    <div className="col-span-5 min-w-0">
                      <div className="truncate text-zinc-200">{f.label}</div>
                      <div className="truncate font-mono text-[11px] text-zinc-600">
                        {f.feature} = {f.value}
                      </div>
                    </div>
                    <div className="col-span-5 h-1.5 overflow-hidden rounded-full bg-zinc-800">
                      <div
                        className={`h-full rounded-full ${f.direction === 'risk_up' ? 'bg-red-500/80' : 'bg-zinc-400'}`}
                        style={{ width: `${(f.importance / maxImportance) * 100}%` }}
                      />
                    </div>
                    <div className="col-span-2 text-right tabular-nums text-zinc-400">
                      {f.direction === 'risk_up' ? '+' : '−'}
                      {(f.importance * 100).toFixed(0)}%
                    </div>
                  </div>
                ))}
                {!event && <p className="text-xs text-zinc-500">No feature data recorded for this event.</p>}
              </div>
              <div className="mt-4 flex gap-4 text-[11px] text-zinc-500">
                <span className="flex items-center gap-1.5">
                  <span className="h-1.5 w-3 rounded-full bg-red-500/80" /> Raises risk
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="h-1.5 w-3 rounded-full bg-zinc-400" /> Lowers risk
                </span>
              </div>
            </Panel>

            <Panel title="Propose a response" description="Requires administrator approval before it takes effect">
              {toast && (
                <Notice tone="success" className="mb-3">
                  {toast}
                </Notice>
              )}
              <form onSubmit={submitAction} className="flex flex-col gap-2 sm:flex-row">
                <select
                  value={actionType}
                  onChange={(e) => setActionType(e.target.value as ResponseActionType)}
                  className={`${inputCls} sm:w-52`}
                >
                  <option value="block_test_source">Block test source</option>
                  <option value="flag">Flag for review</option>
                </select>
                <input
                  value={actionReason}
                  onChange={(e) => setActionReason(e.target.value)}
                  placeholder={`Reason for acting on ${active.src_ip}`}
                  className={`${inputCls} flex-1`}
                />
                <button type="submit" className={btn.primary}>
                  Propose
                </button>
              </form>
              {alertActions.length > 0 && (
                <ul className="mt-4 divide-y divide-zinc-800/60 border-t border-zinc-800/80 text-xs">
                  {alertActions.map((a) => (
                    <li key={a.id} className="flex items-center justify-between py-2">
                      <span className="text-zinc-400">
                        {a.action_type === 'flag' ? 'Flag' : 'Block'} {a.target}
                        <span className="text-zinc-600"> · {a.proposed_by}</span>
                      </span>
                      <span className="capitalize text-zinc-300">{a.status}</span>
                    </li>
                  ))}
                </ul>
              )}
            </Panel>

            <Panel title={`Notes · ${alertNotes.length}`}>
              <div className="space-y-3">
                {alertNotes.map((n) => (
                  <div key={n.id} className="text-xs">
                    <div className="flex items-center gap-2">
                      <span className="font-medium text-zinc-200">{n.author_name}</span>
                      <span className="text-zinc-600">{timeAgo(n.created_at)}</span>
                    </div>
                    <p className="mt-1 leading-relaxed text-zinc-400">{n.note}</p>
                  </div>
                ))}
                {alertNotes.length === 0 && <p className="text-xs text-zinc-500">No notes yet.</p>}
              </div>
              <form onSubmit={submitNote} className="mt-4 flex gap-2 border-t border-zinc-800/80 pt-4">
                <input
                  value={noteText}
                  onChange={(e) => setNoteText(e.target.value)}
                  placeholder="Add a finding or update"
                  className={`${inputCls} flex-1`}
                />
                <button type="submit" className={btn.secondary} disabled={!noteText.trim()}>
                  Add note
                </button>
              </form>
            </Panel>
          </>
        )}
      </div>
    </div>
  );
};
