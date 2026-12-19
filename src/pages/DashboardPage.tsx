import React, { useMemo } from 'react';
import { ChevronRight, Download, Play, ClipboardCheck } from 'lucide-react';
import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { PageId, RiskLevel } from '../types';
import { useApp } from '../services/store';
import { RiskBadge, StatusBadge } from '../components/Badge';

const timeAgo = (iso: string) => {
  const mins = Math.max(0, Math.round((Date.now() - new Date(iso).getTime()) / 60000));
  if (mins < 1) return 'just now';
  if (mins < 60) return `${mins}m ago`;
  return `${Math.floor(mins / 60)}h ${mins % 60}m ago`;
};

const Panel: React.FC<{
  title: string;
  action?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
  flush?: boolean;
}> = ({ title, action, children, className = '', flush }) => (
  <section className={`soc-card rounded-lg ${className}`}>
    <div className="flex h-11 items-center justify-between border-b border-zinc-800/80 px-4">
      <h2 className="text-[13px] font-medium text-zinc-200">{title}</h2>
      {action}
    </div>
    <div className={flush ? '' : 'p-4'}>{children}</div>
  </section>
);

export const DashboardPage: React.FC<{
  onNavigate: (page: PageId) => void;
  onInspectAlert: (alertId: string) => void;
}> = ({ onNavigate, onInspectAlert }) => {
  const { currentUser, events, alerts, actions, blockedSources, models, replay, settings } =
    useApp();

  const isAdmin = currentUser?.role === 'administrator';
  const activeModel = models.find((m) => m.is_active) ?? models[0];

  const openAlerts = alerts.filter((a) => a.status === 'new' || a.status === 'investigating');
  const unassigned = openAlerts.filter((a) => !a.assigned_to).length;
  const highRisk = openAlerts.filter(
    (a) => a.risk_level === 'high' || a.risk_level === 'critical'
  ).length;
  const pending = actions.filter((a) => a.status === 'proposed').length;
  const activeBlocks = blockedSources.filter((b) => b.active).length;
  const flagged = events.filter((e) => e.risk_score >= settings.alert_threshold).length;

  // Real 30-minute buckets over the last 4 hours, computed from alert timestamps
  const timeline = useMemo(() => {
    const now = Date.now();
    const bucketMs = 30 * 60_000;
    const n = 8;
    const origin = now - n * bucketMs;
    const rows = Array.from({ length: n }, (_, i) => ({
      label: new Date(origin + (i + 1) * bucketMs).toLocaleTimeString([], {
        hour: '2-digit',
        minute: '2-digit',
      }),
      total: 0,
      high: 0,
    }));
    alerts.forEach((a) => {
      const idx = Math.floor((new Date(a.created_at).getTime() - origin) / bucketMs);
      if (idx >= 0 && idx < n) {
        rows[idx].total += 1;
        if (a.risk_level === 'high' || a.risk_level === 'critical') rows[idx].high += 1;
      }
    });
    return rows;
  }, [alerts]);

  const severity = useMemo(() => {
    const levels: RiskLevel[] = ['critical', 'high', 'medium', 'low'];
    const bar: Record<RiskLevel, string> = {
      critical: 'bg-red-500',
      high: 'bg-orange-500',
      medium: 'bg-amber-400',
      low: 'bg-zinc-500',
    };
    const max = Math.max(1, ...levels.map((l) => openAlerts.filter((a) => a.risk_level === l).length));
    return levels.map((l) => {
      const count = openAlerts.filter((a) => a.risk_level === l).length;
      return { level: l, count, pct: (count / max) * 100, bar: bar[l] };
    });
  }, [openAlerts]);

  const statusCounts = [
    { label: 'New', value: alerts.filter((a) => a.status === 'new').length },
    { label: 'Investigating', value: alerts.filter((a) => a.status === 'investigating').length },
    { label: 'Resolved', value: alerts.filter((a) => a.status === 'resolved').length },
    { label: 'False positive', value: alerts.filter((a) => a.status === 'false_positive').length },
  ];

  const kpis: Array<{
    label: string;
    value: number;
    sub: string;
    to?: PageId;
  }> = [
    { label: 'Events scored', value: events.length, sub: `${flagged} above alert threshold` },
    { label: 'Open alerts', value: openAlerts.length, sub: `${unassigned} unassigned`, to: 'alerts' },
    { label: 'High & critical', value: highRisk, sub: `Score ≥ ${settings.high_risk_threshold.toFixed(2)}`, to: 'alerts' },
    {
      label: 'Awaiting approval',
      value: pending,
      sub: isAdmin ? 'Response actions' : 'Reviewed by admin',
      to: isAdmin ? 'response-approvals' : undefined,
    },
  ];

  return (
    <div className="space-y-5">
      {/* Replay progress (only while running) */}
      {replay.running && (
        <div className="soc-card flex items-center gap-4 rounded-lg px-4 py-2.5 text-xs">
          <span className="flex items-center gap-2 text-zinc-300">
            <span className="h-1.5 w-1.5 rounded-full bg-blue-400" />
            Replay {replay.paused ? 'paused' : 'in progress'}
          </span>
          <div className="h-1 flex-1 overflow-hidden rounded-full bg-zinc-800">
            <div
              className="h-full bg-zinc-300 transition-all duration-300"
              style={{ width: `${Math.min(100, (replay.processedCount / replay.totalQueue) * 100)}%` }}
            />
          </div>
          <span className="tabular-nums text-zinc-500">
            {replay.processedCount} / {replay.totalQueue}
          </span>
          {replay.latestEvent && (
            <span className="hidden font-mono text-[11px] text-zinc-500 xl:inline">
              last: {replay.latestEvent.predicted_class} from {replay.latestEvent.src_ip}
            </span>
          )}
        </div>
      )}

      {/* KPI strip */}
      <div className="soc-card grid grid-cols-2 divide-zinc-800/80 rounded-lg lg:grid-cols-4 lg:divide-x">
        {kpis.map((k) => {
          const clickable = Boolean(k.to);
          return (
            <button
              key={k.label}
              disabled={!clickable}
              onClick={() => k.to && onNavigate(k.to)}
              className={`group px-5 py-4 text-left ${clickable ? 'hover:bg-zinc-900/60' : 'cursor-default'}`}
            >
              <div className="flex items-center justify-between text-xs text-zinc-500">
                {k.label}
                {clickable && (
                  <ChevronRight
                    className="h-3.5 w-3.5 text-zinc-700 transition-colors group-hover:text-zinc-400"
                    strokeWidth={1.75}
                  />
                )}
              </div>
              <div className="mt-1.5 text-2xl font-semibold tabular-nums text-zinc-50">{k.value}</div>
              <div className="mt-0.5 text-xs text-zinc-500">{k.sub}</div>
            </button>
          );
        })}
      </div>

      {/* Chart + severity */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
        <Panel
          title="Alert volume"
          className="lg:col-span-2"
          action={
            <div className="flex items-center gap-4 text-[11px] text-zinc-500">
              <span className="flex items-center gap-1.5">
                <span className="h-0.5 w-3 rounded bg-zinc-300" /> All
              </span>
              <span className="flex items-center gap-1.5">
                <span className="h-0.5 w-3 rounded bg-red-500" /> High & critical
              </span>
              <span>Last 4 hours</span>
            </div>
          }
        >
          <div className="h-[220px]">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={timeline} margin={{ top: 8, right: 8, left: -18, bottom: 0 }}>
                <CartesianGrid stroke="#1c1f24" vertical={false} />
                <XAxis dataKey="label" tick={{ fill: '#71717a', fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis allowDecimals={false} tick={{ fill: '#71717a', fontSize: 11 }} axisLine={false} tickLine={false} />
                <Tooltip
                  cursor={{ stroke: '#33373f' }}
                  contentStyle={{
                    backgroundColor: '#111317',
                    border: '1px solid #26292f',
                    borderRadius: 6,
                    fontSize: 12,
                    color: '#e4e4e7',
                  }}
                />
                <Line type="monotone" dataKey="total" name="All alerts" stroke="#d4d4d8" strokeWidth={1.75} dot={false} />
                <Line type="monotone" dataKey="high" name="High & critical" stroke="#ef4444" strokeWidth={1.75} dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </Panel>

        <Panel title="Open alerts by severity">
          <div className="space-y-3.5">
            {severity.map((s) => (
              <div key={s.level}>
                <div className="mb-1.5 flex items-center justify-between text-xs">
                  <span className="capitalize text-zinc-400">{s.level}</span>
                  <span className="tabular-nums text-zinc-200">{s.count}</span>
                </div>
                <div className="h-1.5 overflow-hidden rounded-full bg-zinc-800/80">
                  <div className={`h-full rounded-full ${s.bar}`} style={{ width: `${s.pct}%` }} />
                </div>
              </div>
            ))}
          </div>
          <div className="mt-5 border-t border-zinc-800/80 pt-4">
            <div className="mb-2 text-[11px] text-zinc-500">All alerts by status</div>
            <dl className="grid grid-cols-2 gap-y-1.5 text-xs">
              {statusCounts.map((s) => (
                <React.Fragment key={s.label}>
                  <dt className="text-zinc-400">{s.label}</dt>
                  <dd className="text-right tabular-nums text-zinc-200">{s.value}</dd>
                </React.Fragment>
              ))}
            </dl>
          </div>
        </Panel>
      </div>

      {/* Recent alerts + system */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
        <Panel
          title="Recent alerts"
          className="lg:col-span-2"
          flush
          action={
            <button
              onClick={() => onNavigate('alerts')}
              className="flex items-center gap-0.5 text-xs text-zinc-400 hover:text-zinc-100"
            >
              View all <ChevronRight className="h-3.5 w-3.5" strokeWidth={1.75} />
            </button>
          }
        >
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="text-[11px] text-zinc-500">
                <tr className="border-b border-zinc-800/80">
                  <th className="px-4 py-2 font-medium">Severity</th>
                  <th className="px-3 py-2 font-medium">Detection</th>
                  <th className="px-3 py-2 font-medium">Source</th>
                  <th className="px-3 py-2 text-right font-medium">Score</th>
                  <th className="px-3 py-2 font-medium">Status</th>
                  <th className="px-4 py-2 text-right font-medium">Time</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-800/60">
                {alerts.slice(0, 7).map((a) => (
                  <tr
                    key={a.id}
                    onClick={() => onInspectAlert(a.id)}
                    className="cursor-pointer transition-colors hover:bg-zinc-900/70"
                  >
                    <td className="px-4 py-2.5">
                      <RiskBadge level={a.risk_level} />
                    </td>
                    <td className="px-3 py-2.5 text-zinc-200">{a.category}</td>
                    <td className="px-3 py-2.5 font-mono text-[11px] text-zinc-400">{a.src_ip}</td>
                    <td className="px-3 py-2.5 text-right tabular-nums text-zinc-200">
                      {a.risk_score.toFixed(2)}
                    </td>
                    <td className="px-3 py-2.5">
                      <StatusBadge status={a.status} />
                    </td>
                    <td className="whitespace-nowrap px-4 py-2.5 text-right text-zinc-500">
                      {timeAgo(a.created_at)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Panel>

        <div className="space-y-5">
          <Panel title="System">
            <dl className="space-y-2.5 text-xs">
              <div className="flex justify-between gap-3">
                <dt className="text-zinc-500">Active model</dt>
                <dd className="truncate text-right text-zinc-200">{activeModel.name}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-zinc-500">F1 score / FPR</dt>
                <dd className="tabular-nums text-zinc-200">
                  {(activeModel.metrics.f1_score * 100).toFixed(1)}% /{' '}
                  {(activeModel.metrics.false_positive_rate * 100).toFixed(1)}%
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-zinc-500">Alert threshold</dt>
                <dd className="tabular-nums text-zinc-200">{settings.alert_threshold.toFixed(2)}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-zinc-500">Response mode</dt>
                <dd className="text-zinc-200">{settings.simulation_mode ? 'Simulation' : 'Lab blocking'}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-zinc-500">Blocked test sources</dt>
                <dd className="tabular-nums text-zinc-200">{activeBlocks}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-zinc-500">Replay</dt>
                <dd className="text-zinc-200">
                  {replay.running ? (replay.paused ? 'Paused' : 'Running') : 'Idle'}
                </dd>
              </div>
            </dl>
          </Panel>

          <Panel title="Shortcuts" flush>
            <div className="divide-y divide-zinc-800/60">
              {isAdmin && (
                <ShortcutRow icon={Play} label="Start a dataset replay" onClick={() => onNavigate('import-replay')} />
              )}
              {isAdmin && (
                <ShortcutRow
                  icon={ClipboardCheck}
                  label="Review pending approvals"
                  meta={pending ? String(pending) : undefined}
                  onClick={() => onNavigate('response-approvals')}
                />
              )}
              <ShortcutRow icon={Download} label="Export alert report" onClick={() => onNavigate('reports')} />
            </div>
          </Panel>
        </div>
      </div>
    </div>
  );
};

const ShortcutRow: React.FC<{
  icon: React.FC<{ className?: string; strokeWidth?: number }>;
  label: string;
  meta?: string;
  onClick: () => void;
}> = ({ icon: Icon, label, meta, onClick }) => (
  <button
    onClick={onClick}
    className="group flex w-full items-center gap-3 px-4 py-2.5 text-left text-xs text-zinc-300 hover:bg-zinc-900/70"
  >
    <Icon className="h-4 w-4 text-zinc-500" strokeWidth={1.75} />
    <span className="flex-1">{label}</span>
    {meta && <span className="tabular-nums text-zinc-500">{meta}</span>}
    <ChevronRight className="h-3.5 w-3.5 text-zinc-700 group-hover:text-zinc-400" strokeWidth={1.75} />
  </button>
);
