import React from 'react';
import { Download } from 'lucide-react';
import { useApp } from '../services/store';
import { btn, Panel } from '../components/ui';

function downloadFile(filename: string, content: string, mime: string) {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

const csvCell = (v: unknown) => {
  const s = v == null ? '' : String(v);
  return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
};

export const ReportsPage: React.FC = () => {
  const { alerts, actions, events, blockedSources } = useApp();
  const stamp = new Date().toISOString().slice(0, 10);

  const exportAlertsCsv = () => {
    const header = ['id', 'severity', 'risk_score', 'category', 'src_ip', 'dst_ip', 'status', 'assigned_to', 'created_at'];
    const rows = alerts.map((a) =>
      [a.id, a.risk_level, a.risk_score.toFixed(2), a.category, a.src_ip, a.dst_ip, a.status, a.assigned_to ?? '', a.created_at]
        .map(csvCell)
        .join(',')
    );
    downloadFile(`sentinel-alerts-${stamp}.csv`, [header.join(','), ...rows].join('\n'), 'text/csv');
  };

  const exportBlocklistCsv = () => {
    const header = ['source', 'mode', 'active', 'expires_at', 'reason'];
    const rows = blockedSources.map((b) =>
      [b.source_value, b.simulated ? 'simulated' : 'enforced', b.active, b.expires_at, b.reason].map(csvCell).join(',')
    );
    downloadFile(`sentinel-blocklist-${stamp}.csv`, [header.join(','), ...rows].join('\n'), 'text/csv');
  };

  const exportJson = () => {
    downloadFile(
      `sentinel-incidents-${stamp}.json`,
      JSON.stringify(
        {
          generated_at: new Date().toISOString(),
          totals: { events: events.length, alerts: alerts.length, response_actions: actions.length },
          alerts,
          response_actions: actions,
          blocked_sources: blockedSources,
        },
        null,
        2
      ),
      'application/json'
    );
  };

  const reports = [
    {
      title: 'Alert summary',
      format: 'CSV',
      body: `All ${alerts.length} alerts with severity, score, source and destination, status and assignee.`,
      run: exportAlertsCsv,
    },
    {
      title: 'Blocked sources',
      format: 'CSV',
      body: `${blockedSources.length} test-source blocks with mode, status, expiry and reason.`,
      run: exportBlocklistCsv,
    },
    {
      title: 'Incident archive',
      format: 'JSON',
      body: 'Alerts, response actions and blocks in one machine-readable file for documentation.',
      run: exportJson,
    },
  ];

  const resolved = alerts.filter((a) => a.status === 'resolved').length;
  const falsePos = alerts.filter((a) => a.status === 'false_positive').length;

  return (
    <div className="space-y-5">
      <section className="soc-card grid grid-cols-2 divide-zinc-800/80 rounded-lg lg:grid-cols-4 lg:divide-x">
        {[
          ['Events scored', events.length],
          ['Alerts raised', alerts.length],
          ['Resolved', resolved],
          ['False positives', falsePos],
        ].map(([l, v]) => (
          <div key={l} className="px-5 py-4">
            <div className="text-xs text-zinc-500">{l}</div>
            <div className="mt-1.5 text-2xl font-semibold tabular-nums text-zinc-50">{v}</div>
          </div>
        ))}
      </section>

      <Panel flush title="Exports" description="Generated from current data in your browser">
        <ul className="divide-y divide-zinc-800/60">
          {reports.map((r) => (
            <li key={r.title} className="flex flex-wrap items-center justify-between gap-4 px-4 py-3.5">
              <div className="min-w-0">
                <div className="flex items-center gap-2 text-xs">
                  <span className="font-medium text-zinc-100">{r.title}</span>
                  <span className="rounded border border-zinc-800 px-1.5 py-px font-mono text-[10px] text-zinc-500">
                    {r.format}
                  </span>
                </div>
                <p className="mt-0.5 text-xs text-zinc-500">{r.body}</p>
              </div>
              <button onClick={r.run} className={btn.secondary}>
                <Download className="h-3.5 w-3.5" strokeWidth={1.75} /> Download
              </button>
            </li>
          ))}
        </ul>
      </Panel>
    </div>
  );
};
