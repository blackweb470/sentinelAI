import React, { useMemo, useState } from 'react';
import { Search } from 'lucide-react';
import { useApp } from '../services/store';
import { EmptyState, inputCls, Panel, tbody, td, th, theadRow, trHover } from '../components/ui';

export const AuditLogPage: React.FC = () => {
  const { auditLogs } = useApp();
  const [query, setQuery] = useState('');
  const [actionFilter, setActionFilter] = useState('ALL');

  const actionsList = useMemo(
    () => ['ALL', ...Array.from(new Set(auditLogs.map((l) => l.action))).sort()],
    [auditLogs]
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return auditLogs.filter((l) => {
      if (actionFilter !== 'ALL' && l.action !== actionFilter) return false;
      if (q && !`${l.actor_name} ${l.action} ${l.object_type} ${l.object_id} ${JSON.stringify(l.details)}`.toLowerCase().includes(q))
        return false;
      return true;
    });
  }, [auditLogs, query, actionFilter]);

  const humanize = (a: string) => a.toLowerCase().replace(/_/g, ' ').replace(/^\w/, (c) => c.toUpperCase());

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative">
            <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-zinc-500" strokeWidth={1.75} />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search actor, object or details"
              className={`${inputCls} w-64 pl-8`}
            />
          </div>
          <select value={actionFilter} onChange={(e) => setActionFilter(e.target.value)} className={`${inputCls} w-56`}>
            {actionsList.map((a) => (
              <option key={a} value={a}>
                {a === 'ALL' ? 'All actions' : humanize(a)}
              </option>
            ))}
          </select>
        </div>
        <span className="text-xs text-zinc-500">
          {filtered.length} entries · read-only
        </span>
      </div>

      <Panel flush>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className={theadRow}>
                <th className={th}>Time</th>
                <th className={th}>Actor</th>
                <th className={th}>Action</th>
                <th className={th}>Object</th>
                <th className={th}>Details</th>
              </tr>
            </thead>
            <tbody className={tbody}>
              {filtered.map((l) => (
                <tr key={l.id} className={trHover}>
                  <td className={`${td} whitespace-nowrap tabular-nums text-zinc-500`}>
                    {new Date(l.created_at).toLocaleString([], {
                      month: 'short',
                      day: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit',
                      second: '2-digit',
                    })}
                  </td>
                  <td className={`${td} whitespace-nowrap text-zinc-200`}>{l.actor_name}</td>
                  <td className={`${td} whitespace-nowrap`}>{humanize(l.action)}</td>
                  <td className={`${td} whitespace-nowrap font-mono text-[11px] text-zinc-500`}>
                    {l.object_type}/{l.object_id}
                  </td>
                  <td className={`${td} max-w-md truncate font-mono text-[11px] text-zinc-500`} title={JSON.stringify(l.details)}>
                    {Object.entries(l.details)
                      .map(([k, v]) => `${k}=${typeof v === 'object' ? JSON.stringify(v) : String(v)}`)
                      .join('  ') || '—'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {filtered.length === 0 && <EmptyState>No entries match your search.</EmptyState>}
        </div>
      </Panel>
    </div>
  );
};
