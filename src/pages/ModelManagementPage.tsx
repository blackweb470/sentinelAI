import React, { useState } from 'react';
import { useApp } from '../services/store';
import { btn, Panel, tbody, td, th, theadRow, timeAgo, trHover } from '../components/ui';

export const ModelManagementPage: React.FC = () => {
  const { models, activateModel } = useApp();
  const [selectedId, setSelectedId] = useState(models.find((m) => m.is_active)?.id ?? models[0].id);
  const selected = models.find((m) => m.id === selectedId) ?? models[0];
  const cm = selected.metrics.confusion_matrix;
  const rowTotals = cm.rows.map((r) => r.reduce((s, v) => s + v, 0));

  const metrics = [
    ['Accuracy', selected.metrics.accuracy],
    ['Precision', selected.metrics.precision],
    ['Recall', selected.metrics.recall],
    ['F1 score', selected.metrics.f1_score],
    ['False positive rate', selected.metrics.false_positive_rate],
  ] as const;

  return (
    <div className="space-y-5">
      <Panel flush title="Registered versions">
        <table className="w-full">
          <thead>
            <tr className={theadRow}>
              <th className={th}>Version</th>
              <th className={th}>Algorithm</th>
              <th className={`${th} text-right`}>F1</th>
              <th className={`${th} text-right`}>FPR</th>
              <th className={th}>Registered</th>
              <th className={th} />
            </tr>
          </thead>
          <tbody className={tbody}>
            {models.map((m) => (
              <tr
                key={m.id}
                onClick={() => setSelectedId(m.id)}
                className={`cursor-pointer ${trHover} ${selected.id === m.id ? 'bg-zinc-800/50' : ''}`}
              >
                <td className={td}>
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-[11px] text-zinc-100">{m.name}</span>
                    {m.is_active && (
                      <span className="inline-flex items-center gap-1 rounded border border-zinc-700 px-1.5 py-px text-[10px] text-zinc-300">
                        <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" /> Active
                      </span>
                    )}
                  </div>
                </td>
                <td className={`${td} text-zinc-500`}>{m.algorithm}</td>
                <td className={`${td} text-right tabular-nums`}>{(m.metrics.f1_score * 100).toFixed(1)}%</td>
                <td className={`${td} text-right tabular-nums`}>{(m.metrics.false_positive_rate * 100).toFixed(1)}%</td>
                <td className={`${td} whitespace-nowrap text-zinc-500`}>{timeAgo(m.created_at)}</td>
                <td className={`${td} text-right`}>
                  {!m.is_active && (
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        activateModel(m.id);
                      }}
                      className={btn.secondary}
                    >
                      Make active
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </Panel>

      <section className="soc-card rounded-lg">
        <div className="border-b border-zinc-800/80 px-4 py-2.5">
          <h2 className="font-mono text-[13px] text-zinc-200">{selected.name}</h2>
          <p className="mt-0.5 text-xs text-zinc-500">{selected.training_data_note}</p>
        </div>
        <div className="grid grid-cols-2 divide-zinc-800/80 sm:grid-cols-5 sm:divide-x">
          {metrics.map(([label, v]) => (
            <div key={label} className="px-4 py-3.5">
              <div className="text-[11px] text-zinc-500">{label}</div>
              <div className="mt-1 text-xl font-semibold tabular-nums text-zinc-50">{(v * 100).toFixed(1)}%</div>
            </div>
          ))}
        </div>
      </section>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <Panel title="Confusion matrix" description="Rows are actual classes, columns are predictions">
          <div className="overflow-x-auto">
            <table className="w-full border-separate border-spacing-0.5 text-center text-[11px] tabular-nums">
              <thead>
                <tr>
                  <th />
                  {cm.labels.map((l) => (
                    <th key={l} className="pb-1.5 font-medium text-zinc-500">
                      {l}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {cm.rows.map((row, ri) => (
                  <tr key={cm.labels[ri]}>
                    <td className="pr-2 text-right font-medium text-zinc-500">{cm.labels[ri]}</td>
                    {row.map((val, ci) => {
                      const share = val / rowTotals[ri];
                      const diag = ri === ci;
                      return (
                        <td
                          key={ci}
                          title={`${(share * 100).toFixed(1)}% of actual ${cm.labels[ri]}`}
                          className="rounded py-2"
                          style={{
                            backgroundColor: diag
                              ? `rgba(228,228,231,${0.06 + share * 0.3})`
                              : val > 0
                              ? `rgba(239,68,68,${Math.min(0.35, 0.05 + share * 4)})`
                              : 'transparent',
                            color: diag ? '#fafafa' : '#a1a1aa',
                          }}
                        >
                          {val}
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Panel>

        <Panel flush title="Per-class results">
          <table className="w-full">
            <thead>
              <tr className={theadRow}>
                <th className={th}>Class</th>
                <th className={`${th} text-right`}>Precision</th>
                <th className={`${th} text-right`}>Recall</th>
                <th className={`${th} text-right`}>F1</th>
                <th className={`${th} text-right`}>Support</th>
              </tr>
            </thead>
            <tbody className={tbody}>
              {selected.metrics.per_class.map((c) => (
                <tr key={c.category} className={trHover}>
                  <td className={`${td} text-zinc-200`}>{c.category}</td>
                  <td className={`${td} text-right tabular-nums`}>{(c.precision * 100).toFixed(1)}%</td>
                  <td className={`${td} text-right tabular-nums`}>{(c.recall * 100).toFixed(1)}%</td>
                  <td className={`${td} text-right tabular-nums text-zinc-100`}>{(c.f1 * 100).toFixed(1)}%</td>
                  <td className={`${td} text-right tabular-nums text-zinc-500`}>{c.support}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <div className="border-t border-zinc-800/80 px-4 py-2.5 font-mono text-[11px] text-zinc-600">
            {selected.file_path}
          </div>
        </Panel>
      </div>
    </div>
  );
};
