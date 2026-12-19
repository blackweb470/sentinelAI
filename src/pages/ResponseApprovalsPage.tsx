import React from 'react';
import { Check, RotateCcw, X } from 'lucide-react';
import { useApp } from '../services/store';
import { ActionStatusBadge } from '../components/Badge';
import {
  btn,
  EmptyState,
  Panel,
  tbody,
  td,
  th,
  theadRow,
  timeAgo,
  Toggle,
  trHover,
} from '../components/ui';

export const ResponseApprovalsPage: React.FC = () => {
  const {
    actions,
    blockedSources,
    settings,
    updateSettings,
    approveResponseAction,
    rejectResponseAction,
    revertResponseAction,
  } = useApp();

  const pending = actions.filter((a) => a.status === 'proposed');
  const history = actions.filter((a) => a.status !== 'proposed');
  const activeBlocks = blockedSources.filter((b) => b.active).length;

  return (
    <div className="space-y-5">
      {/* Mode */}
      <section className="soc-card flex flex-wrap items-center justify-between gap-4 rounded-lg px-4 py-3.5">
        <div>
          <div className="text-[13px] font-medium text-zinc-200">Simulation mode</div>
          <p className="mt-0.5 text-xs text-zinc-500">
            {settings.simulation_mode
              ? 'On. Approved blocks are recorded as “would have blocked” and nothing is refused.'
              : `Off. Approved blocks are enforced against lab test sources and expire after ${settings.default_block_ttl_minutes} minutes.`}
          </p>
        </div>
        <Toggle
          label="Simulation mode"
          checked={settings.simulation_mode}
          onChange={() => updateSettings({ simulation_mode: !settings.simulation_mode })}
        />
      </section>

      {/* Pending */}
      <Panel
        flush
        title={`Awaiting approval · ${pending.length}`}
        description="Nothing is flagged or blocked until you approve it"
      >
        {pending.length === 0 ? (
          <EmptyState>No actions are waiting for review.</EmptyState>
        ) : (
          <ul className="divide-y divide-zinc-800/60">
            {pending.map((a) => (
              <li key={a.id} className="flex flex-wrap items-center justify-between gap-4 px-4 py-3.5">
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs">
                    <span className="font-medium text-zinc-100">
                      {a.action_type === 'flag' ? 'Flag' : 'Block'}{' '}
                      <span className="font-mono">{a.target}</span>
                    </span>
                    <span className="text-zinc-600">·</span>
                    <span className="text-zinc-500">alert {a.alert_id}</span>
                    <span className="text-zinc-600">·</span>
                    <span className="text-zinc-500">{timeAgo(a.created_at)}</span>
                  </div>
                  <p className="mt-1 text-xs text-zinc-400">{a.reason}</p>
                  <p className="mt-0.5 text-[11px] text-zinc-600">Proposed by {a.proposed_by}</p>
                </div>
                <div className="flex gap-2">
                  <button onClick={() => rejectResponseAction(a.id)} className={btn.secondary}>
                    <X className="h-3.5 w-3.5" strokeWidth={2} /> Reject
                  </button>
                  <button onClick={() => approveResponseAction(a.id)} className={btn.primary}>
                    <Check className="h-3.5 w-3.5" strokeWidth={2} /> Approve
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </Panel>

      {/* Blocked sources */}
      <Panel flush title={`Blocked test sources · ${activeBlocks} active`} description="Every block expires and can be reverted">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className={theadRow}>
                <th className={th}>Source</th>
                <th className={th}>Mode</th>
                <th className={th}>Status</th>
                <th className={th}>Expires</th>
                <th className={th}>Reason</th>
                <th className={th} />
              </tr>
            </thead>
            <tbody className={tbody}>
              {blockedSources.map((b) => (
                <tr key={b.id} className={trHover}>
                  <td className={`${td} font-mono text-[11px] text-zinc-100`}>{b.source_value}</td>
                  <td className={`${td} text-zinc-500`}>{b.simulated ? 'Simulated' : 'Enforced'}</td>
                  <td className={td}>
                    <span className="inline-flex items-center gap-1.5">
                      <span className={`h-1.5 w-1.5 rounded-full ${b.active ? 'bg-red-500' : 'bg-zinc-600'}`} />
                      {b.active ? 'Active' : 'Inactive'}
                    </span>
                  </td>
                  <td className={`${td} whitespace-nowrap text-zinc-500`}>{b.active ? timeAgo(b.expires_at) : '—'}</td>
                  <td className={`${td} max-w-sm text-zinc-500`}>{b.reason}</td>
                  <td className={`${td} text-right`}>
                    {b.active && (
                      <button onClick={() => revertResponseAction(b.action_id)} className={btn.ghost}>
                        <RotateCcw className="h-3.5 w-3.5" strokeWidth={1.75} /> Revert
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {blockedSources.length === 0 && <EmptyState>No sources have been blocked.</EmptyState>}
        </div>
      </Panel>

      {/* History */}
      <Panel flush title="History">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className={theadRow}>
                <th className={th}>Action</th>
                <th className={th}>Target</th>
                <th className={th}>Status</th>
                <th className={th}>Proposed by</th>
                <th className={th}>Reviewed by</th>
                <th className={th}>When</th>
              </tr>
            </thead>
            <tbody className={tbody}>
              {history.map((h) => (
                <tr key={h.id} className={trHover}>
                  <td className={`${td} text-zinc-200`}>{h.action_type === 'flag' ? 'Flag' : 'Block test source'}</td>
                  <td className={`${td} font-mono text-[11px]`}>{h.target}</td>
                  <td className={td}>
                    <ActionStatusBadge status={h.status} />
                  </td>
                  <td className={`${td} text-zinc-500`}>{h.proposed_by}</td>
                  <td className={`${td} text-zinc-500`}>{h.approved_by ?? '—'}</td>
                  <td className={`${td} whitespace-nowrap text-zinc-500`}>
                    {timeAgo(h.reverted_at ?? h.applied_at ?? h.created_at)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {history.length === 0 && <EmptyState>No reviewed actions yet.</EmptyState>}
        </div>
      </Panel>
    </div>
  );
};
