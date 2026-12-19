import React, { useRef, useState } from 'react';
import { FileUp, Pause, Play, Square } from 'lucide-react';
import { useApp } from '../services/store';
import {
  btn,
  Field,
  inputCls,
  Notice,
  Panel,
  Segmented,
  tbody,
  td,
  th,
  theadRow,
  timeAgo,
  trHover,
} from '../components/ui';

export const ImportReplayPage: React.FC = () => {
  const {
    dataSources,
    importCsvEvents,
    replay,
    startReplay,
    togglePauseReplay,
    stopReplay,
    setReplaySpeed,
    events,
  } = useApp();

  const fileInputRef = useRef<HTMLInputElement>(null);
  const [dragOver, setDragOver] = useState(false);
  const [selectedSource, setSelectedSource] = useState(dataSources[1]?.id ?? dataSources[0]?.id ?? '');
  const [msg, setMsg] = useState<{ tone: 'success' | 'error'; text: string } | null>(null);

  const handleFile = (file: File | undefined) => {
    if (!file) return;
    if (!file.name.toLowerCase().endsWith('.csv')) {
      setMsg({ tone: 'error', text: `${file.name} was rejected. Only .csv files are accepted.` });
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      setMsg({ tone: 'error', text: `${file.name} is larger than the 10 MB limit.` });
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const lines = String(reader.result ?? '').split(/\r?\n/).filter((l) => l.trim());
      const rows = Math.max(1, lines.length - 1);
      importCsvEvents(file.name, rows);
      setMsg({ tone: 'success', text: `${file.name} imported · ${rows} rows. A sample has been scored and added to Events.` });
    };
    reader.readAsText(file);
  };

  const progress = Math.min(100, (replay.processedCount / replay.totalQueue) * 100);
  const state = replay.running ? (replay.paused ? 'Paused' : 'Running') : 'Idle';

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <Panel title="Upload a dataset" description="CSV only, up to 10 MB. Files are parsed, never executed.">
          <div
            onClick={() => fileInputRef.current?.click()}
            onDragOver={(e) => {
              e.preventDefault();
              setDragOver(true);
            }}
            onDragLeave={() => setDragOver(false)}
            onDrop={(e) => {
              e.preventDefault();
              setDragOver(false);
              handleFile(e.dataTransfer.files[0]);
            }}
            className={`flex cursor-pointer flex-col items-center justify-center rounded-md border border-dashed px-6 py-10 text-center transition-colors ${
              dragOver ? 'border-zinc-500 bg-zinc-900/70' : 'border-zinc-700 hover:border-zinc-600 hover:bg-zinc-900/40'
            }`}
          >
            <FileUp className="h-5 w-5 text-zinc-500" strokeWidth={1.5} />
            <p className="mt-3 text-sm text-zinc-200">Drop a CSV file here, or click to browse</p>
            <p className="mt-1 text-xs text-zinc-500">Expected columns follow the UNSW-NB15 flow schema</p>
            <input
              ref={fileInputRef}
              type="file"
              accept=".csv"
              className="hidden"
              onChange={(e) => {
                handleFile(e.target.files?.[0]);
                e.target.value = '';
              }}
            />
          </div>
          {msg && (
            <Notice tone={msg.tone} className="mt-3">
              {msg.text}
            </Notice>
          )}
        </Panel>

        <Panel
          title="Replay a dataset"
          description="Streams stored rows through the model to simulate live traffic"
          action={
            <span className="flex items-center gap-1.5 text-xs text-zinc-400">
              <span
                className={`h-1.5 w-1.5 rounded-full ${
                  state === 'Running' ? 'bg-blue-400' : state === 'Paused' ? 'bg-amber-400' : 'bg-zinc-600'
                }`}
              />
              {state}
            </span>
          }
        >
          <div className="space-y-4">
            <Field label="Dataset">
              <select
                value={selectedSource}
                onChange={(e) => setSelectedSource(e.target.value)}
                disabled={replay.running}
                className={inputCls}
              >
                {dataSources.map((ds) => (
                  <option key={ds.id} value={ds.id}>
                    {ds.name} · {ds.row_count} rows
                  </option>
                ))}
              </select>
            </Field>

            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-zinc-400">Speed</span>
              <Segmented<1 | 2 | 5>
                value={replay.speed}
                onChange={setReplaySpeed}
                options={[
                  { value: 1, label: '1×' },
                  { value: 2, label: '2×' },
                  { value: 5, label: '5×' },
                ]}
              />
            </div>

            <div>
              <div className="mb-1.5 flex justify-between text-xs">
                <span className="text-zinc-500">Progress</span>
                <span className="tabular-nums text-zinc-300">
                  {replay.processedCount} / {replay.totalQueue}
                </span>
              </div>
              <div className="h-1.5 overflow-hidden rounded-full bg-zinc-800">
                <div className="h-full bg-zinc-300 transition-all duration-300" style={{ width: `${progress}%` }} />
              </div>
            </div>

            <div className="flex gap-2">
              {!replay.running ? (
                <button onClick={() => startReplay(selectedSource)} className={`${btn.primary} flex-1`}>
                  <Play className="h-3.5 w-3.5" strokeWidth={2} /> Start replay
                </button>
              ) : (
                <>
                  <button onClick={togglePauseReplay} className={`${btn.secondary} flex-1`}>
                    {replay.paused ? (
                      <>
                        <Play className="h-3.5 w-3.5" strokeWidth={2} /> Resume
                      </>
                    ) : (
                      <>
                        <Pause className="h-3.5 w-3.5" strokeWidth={2} /> Pause
                      </>
                    )}
                  </button>
                  <button onClick={stopReplay} className={`${btn.danger} flex-1`}>
                    <Square className="h-3.5 w-3.5" strokeWidth={2} /> Stop
                  </button>
                </>
              )}
            </div>
          </div>
        </Panel>
      </div>

      <Panel title="Datasets" flush>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className={theadRow}>
                <th className={th}>Name</th>
                <th className={th}>Type</th>
                <th className={`${th} text-right`}>Rows</th>
                <th className={th}>Uploaded by</th>
                <th className={th}>Added</th>
                <th className={th}>Description</th>
              </tr>
            </thead>
            <tbody className={tbody}>
              {dataSources.map((ds) => (
                <tr key={ds.id} className={trHover}>
                  <td className={`${td} font-mono text-[11px] text-zinc-200`}>{ds.name}</td>
                  <td className={`${td} text-zinc-500`}>{ds.type === 'file_import' ? 'File import' : 'Replay'}</td>
                  <td className={`${td} text-right tabular-nums`}>{ds.row_count}</td>
                  <td className={`${td} text-zinc-500`}>{ds.uploaded_by}</td>
                  <td className={`${td} whitespace-nowrap text-zinc-500`}>{timeAgo(ds.created_at)}</td>
                  <td className={`${td} max-w-md text-zinc-500`}>{ds.description}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Panel>

      <Panel title="Latest scored events" flush>
        <div className="divide-y divide-zinc-800/60 font-mono text-[11px]">
          {events.slice(0, 8).map((e) => (
            <div key={e.id} className="grid grid-cols-12 gap-3 px-4 py-2">
              <span className="col-span-2 text-zinc-600">{new Date(e.processed_at).toLocaleTimeString()}</span>
              <span className="col-span-5 truncate text-zinc-300">
                {e.src_ip} → {e.dst_ip}:{e.dst_port} {e.protocol}
              </span>
              <span className={`col-span-3 ${e.predicted_class === 'Normal' ? 'text-zinc-500' : 'text-zinc-200'}`}>
                {e.predicted_class}
              </span>
              <span className="col-span-2 text-right tabular-nums text-zinc-300">{e.risk_score.toFixed(2)}</span>
            </div>
          ))}
        </div>
      </Panel>
    </div>
  );
};
