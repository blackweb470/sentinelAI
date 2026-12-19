import React, { useMemo, useState } from 'react';
import { X } from 'lucide-react';
import { AttackCategory, SecurityEvent } from '../types';
import { computeRiskLevel, useApp } from '../services/store';
import { RiskBadge } from '../components/Badge';
import { EmptyState, inputCls, Panel, tbody, td, th, theadRow, trHover } from '../components/ui';

const CATEGORIES: Array<AttackCategory | 'ALL'> = [
  'ALL', 'Normal', 'DoS', 'Exploits', 'Reconnaissance', 'Brute Force', 'Fuzzers', 'Backdoor',
];

export const EventHistoryPage: React.FC<{ globalSearch: string }> = ({ globalSearch }) => {
  const { events, settings, models } = useApp();
  const [category, setCategory] = useState<AttackCategory | 'ALL'>('ALL');
  const [minScore, setMinScore] = useState(0);
  const [selected, setSelected] = useState<SecurityEvent | null>(null);

  const filtered = useMemo(() => {
    const q = globalSearch.trim().toLowerCase();
    return events.filter((e) => {
      if (category !== 'ALL' && e.predicted_class !== category) return false;
      if (e.risk_score < minScore) return false;
      if (q && !`${e.id} ${e.src_ip} ${e.dst_ip} ${e.predicted_class} ${e.protocol}`.toLowerCase().includes(q))
        return false;
      return true;
    });
  }, [events, category, minScore, globalSearch]);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-3">
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value as AttackCategory | 'ALL')}
            className={`${inputCls} w-44`}
          >
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c === 'ALL' ? 'All classes' : c}
              </option>
            ))}
          </select>
          <label className="flex items-center gap-2 text-xs text-zinc-500">
            Minimum score
            <input
              type="range"
              min={0}
              max={0.95}
              step={0.05}
              value={minScore}
              onChange={(e) => setMinScore(Number(e.target.value))}
              className="w-28 accent-zinc-300"
            />
            <span className="w-8 tabular-nums text-zinc-200">{minScore.toFixed(2)}</span>
          </label>
        </div>
        <span className="text-xs text-zinc-500">
          {filtered.length} of {events.length} events
        </span>
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <Panel flush className={selected ? 'lg:col-span-8' : 'lg:col-span-12'}>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className={theadRow}>
                  <th className={th}>Time</th>
                  <th className={th}>Source → destination</th>
                  <th className={th}>Protocol</th>
                  <th className={th}>Predicted class</th>
                  <th className={`${th} text-right`}>Score</th>
                  <th className={th}>Severity</th>
                </tr>
              </thead>
              <tbody className={tbody}>
                {filtered.map((evt) => (
                  <tr
                    key={evt.id}
                    onClick={() => setSelected(evt)}
                    className={`cursor-pointer ${trHover} ${selected?.id === evt.id ? 'bg-zinc-800/50' : ''}`}
                  >
                    <td className={`${td} whitespace-nowrap text-zinc-500`}>
                      {new Date(evt.event_time).toLocaleTimeString()}
                    </td>
                    <td className={`${td} font-mono text-[11px]`}>
                      {evt.src_ip} → {evt.dst_ip}:{evt.dst_port}
                    </td>
                    <td className={`${td} text-zinc-500`}>{evt.protocol}</td>
                    <td className={`${td} text-zinc-200`}>{evt.predicted_class}</td>
                    <td className={`${td} text-right tabular-nums text-zinc-200`}>{evt.risk_score.toFixed(2)}</td>
                    <td className={td}>
                      <RiskBadge level={computeRiskLevel(evt.risk_score, settings)} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {filtered.length === 0 && <EmptyState>No events match these filters.</EmptyState>}
          </div>
        </Panel>

        {selected && (
          <Panel
            className="lg:col-span-4"
            title="Event details"
            description={selected.id}
            action={
              <button onClick={() => setSelected(null)} aria-label="Close" className="text-zinc-500 hover:text-zinc-200">
                <X className="h-4 w-4" strokeWidth={1.75} />
              </button>
            }
          >
            <dl className="space-y-2 text-xs">
              {[
                ['Source', selected.src_ip],
                ['Destination', `${selected.dst_ip}:${selected.dst_port}`],
                ['Predicted class', selected.predicted_class],
                ['Risk score', selected.risk_score.toFixed(2)],
                ['Model', models.find((m) => m.id === selected.model_version_id)?.name ?? selected.model_version_id],
              ].map(([k, v]) => (
                <div key={k} className="flex justify-between gap-3">
                  <dt className="text-zinc-500">{k}</dt>
                  <dd className="truncate text-right text-zinc-200">{v}</dd>
                </div>
              ))}
            </dl>
            <div className="mt-4 border-t border-zinc-800/80 pt-4">
              <div className="mb-2 text-[11px] text-zinc-500">Raw features</div>
              <pre className="max-h-72 overflow-auto rounded-md border border-zinc-800 bg-[#0b0c0e] p-3 font-mono text-[11px] leading-relaxed text-zinc-300">
                {JSON.stringify(selected.features, null, 2)}
              </pre>
            </div>
          </Panel>
        )}
      </div>
    </div>
  );
};
