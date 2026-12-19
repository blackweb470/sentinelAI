import React, { useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { AttackCategory, ResponseActionType } from '../types';
import { useApp } from '../services/store';
import { btn, EmptyState, Field, inputCls, Panel, Toggle } from '../components/ui';

const Slider: React.FC<{
  label: string;
  value: number;
  display: string;
  min: number;
  max: number;
  step: number;
  hint: string;
  onChange: (v: number) => void;
}> = ({ label, value, display, min, max, step, hint, onChange }) => (
  <div>
    <div className="mb-2 flex items-baseline justify-between">
      <span className="text-xs font-medium text-zinc-300">{label}</span>
      <span className="text-sm font-semibold tabular-nums text-zinc-100">{display}</span>
    </div>
    <input
      type="range"
      min={min}
      max={max}
      step={step}
      value={value}
      onChange={(e) => onChange(Number(e.target.value))}
      className="w-full accent-zinc-300"
    />
    <p className="mt-1.5 text-[11px] text-zinc-500">{hint}</p>
  </div>
);

export const ResponseRulesPage: React.FC = () => {
  const { settings, updateSettings, rules, createRule, toggleRule, deleteRule, events } = useApp();

  const [name, setName] = useState('');
  const [category, setCategory] = useState<AttackCategory | 'ANY'>('DoS');
  const [minScore, setMinScore] = useState(0.85);
  const [actionType, setActionType] = useState<ResponseActionType>('block_test_source');

  const aboveAlert = events.filter((e) => e.risk_score >= settings.alert_threshold).length;
  const aboveHigh = events.filter((e) => e.risk_score >= settings.high_risk_threshold).length;

  const addRule = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    createRule(name, category, minScore, actionType);
    setName('');
  };

  return (
    <div className="space-y-5">
      <Panel title="Detection thresholds" description="Lower values catch more activity but raise false alarms">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
          <Slider
            label="Alert threshold"
            value={settings.alert_threshold}
            display={settings.alert_threshold.toFixed(2)}
            min={0.2}
            max={0.75}
            step={0.05}
            hint={`${aboveAlert} of ${events.length} current events would raise an alert`}
            onChange={(v) => updateSettings({ alert_threshold: v })}
          />
          <Slider
            label="High-risk threshold"
            value={settings.high_risk_threshold}
            display={settings.high_risk_threshold.toFixed(2)}
            min={0.6}
            max={0.9}
            step={0.02}
            hint={`${aboveHigh} events would be marked high or critical`}
            onChange={(v) => updateSettings({ high_risk_threshold: v })}
          />
          <Slider
            label="Block expiry"
            value={settings.default_block_ttl_minutes}
            display={`${settings.default_block_ttl_minutes} min`}
            min={5}
            max={120}
            step={5}
            hint="How long an approved block lasts before it lifts automatically"
            onChange={(v) => updateSettings({ default_block_ttl_minutes: v })}
          />
        </div>
      </Panel>

      <Panel title="New response rule" description="Rules only suggest actions. An administrator still approves each one.">
        <form onSubmit={addRule} className="grid grid-cols-1 items-end gap-3 md:grid-cols-12">
          <Field label="Name" className="md:col-span-4">
            <input value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Block critical brute force" className={inputCls} />
          </Field>
          <Field label="When class is" className="md:col-span-2">
            <select value={category} onChange={(e) => setCategory(e.target.value as AttackCategory | 'ANY')} className={inputCls}>
              <option value="ANY">Any</option>
              <option value="DoS">DoS</option>
              <option value="Exploits">Exploits</option>
              <option value="Reconnaissance">Reconnaissance</option>
              <option value="Brute Force">Brute Force</option>
              <option value="Fuzzers">Fuzzers</option>
              <option value="Backdoor">Backdoor</option>
            </select>
          </Field>
          <Field label="And score ≥" className="md:col-span-2">
            <input
              type="number"
              min={0.3}
              max={0.99}
              step={0.01}
              value={minScore}
              onChange={(e) => setMinScore(Number(e.target.value))}
              className={`${inputCls} tabular-nums`}
            />
          </Field>
          <Field label="Suggest" className="md:col-span-2">
            <select value={actionType} onChange={(e) => setActionType(e.target.value as ResponseActionType)} className={inputCls}>
              <option value="block_test_source">Block test source</option>
              <option value="flag">Flag for review</option>
            </select>
          </Field>
          <button type="submit" disabled={!name.trim()} className={`${btn.primary} md:col-span-2`}>
            <Plus className="h-3.5 w-3.5" strokeWidth={2} /> Add rule
          </button>
        </form>
      </Panel>

      <Panel flush title={`Rules · ${rules.length}`}>
        {rules.length === 0 ? (
          <EmptyState>No rules configured.</EmptyState>
        ) : (
          <ul className="divide-y divide-zinc-800/60">
            {rules.map((r) => (
              <li key={r.id} className="flex items-center justify-between gap-4 px-4 py-3">
                <div className="min-w-0">
                  <div className={`text-xs font-medium ${r.enabled ? 'text-zinc-100' : 'text-zinc-500'}`}>{r.name}</div>
                  <div className="mt-0.5 font-mono text-[11px] text-zinc-500">
                    class = {r.condition.category} and score ≥ {r.condition.min_risk_score.toFixed(2)} →{' '}
                    {r.action_type === 'flag' ? 'flag' : 'block test source'}
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <Toggle label={`Enable ${r.name}`} checked={r.enabled} onChange={() => toggleRule(r.id)} />
                  <button
                    onClick={() => deleteRule(r.id)}
                    aria-label={`Delete ${r.name}`}
                    className="rounded-md p-1.5 text-zinc-600 hover:bg-zinc-800/60 hover:text-red-400"
                  >
                    <Trash2 className="h-3.5 w-3.5" strokeWidth={1.75} />
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </Panel>
    </div>
  );
};
