import React from 'react';
import { Search, X } from 'lucide-react';
import { PageId } from '../types';
import { useApp } from '../services/store';

const PAGE_TITLES: Record<PageId, { title: string; subtitle: string }> = {
  dashboard: { title: 'Overview', subtitle: 'Detection activity and items needing attention' },
  alerts: { title: 'Alerts', subtitle: 'Investigate scored alerts and record findings' },
  events: { title: 'Events', subtitle: 'All events scored by the active model' },
  'import-replay': { title: 'Import & Replay', subtitle: 'Upload CSV datasets or replay them through the engine' },
  'response-approvals': { title: 'Approvals', subtitle: 'Review proposed response actions' },
  'response-rules': { title: 'Rules & Thresholds', subtitle: 'Detection cut-offs and response suggestions' },
  models: { title: 'Models', subtitle: 'Registered model versions and evaluation results' },
  users: { title: 'Users', subtitle: 'Accounts, access requests and role assignments' },
  audit: { title: 'Audit Log', subtitle: 'Append-only record of system activity' },
  reports: { title: 'Reports', subtitle: 'Export alert and incident data' },
  profile: { title: 'Profile', subtitle: 'Your account details, password and recent activity' },
};

export const Topbar: React.FC<{
  activePage: PageId;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  onNavigate: (page: PageId) => void;
}> = ({ activePage, searchQuery, onSearchChange, onNavigate }) => {
  const { currentUser, settings, replay } = useApp();
  const isAdmin = currentUser?.role === 'administrator';
  const meta = PAGE_TITLES[activePage];

  return (
    <header className="flex h-14 shrink-0 items-center justify-between gap-4 border-b border-zinc-800/80 bg-[#0b0c0e] px-6">
      {/* Title */}
      <div className="min-w-0">
        <h1 className="truncate text-sm font-semibold text-zinc-100">{meta.title}</h1>
        <p className="hidden truncate text-[11px] text-zinc-500 sm:block">{meta.subtitle}</p>
      </div>

      {/* Right: Search & subtle status */}
      <div className="flex items-center gap-3">
        {replay.running && (
          <button
            type="button"
            onClick={() => isAdmin && onNavigate('import-replay')}
            disabled={!isAdmin}
            className="hidden items-center gap-1.5 rounded-md border border-zinc-800 bg-[#111317] px-2.5 py-1 text-[11px] text-zinc-300 hover:border-zinc-700 disabled:cursor-default lg:inline-flex"
          >
            <span className="h-1.5 w-1.5 rounded-full bg-blue-400" />
            Replay {replay.paused ? 'paused' : 'running'} ·{' '}
            <span className="tabular-nums text-zinc-500">
              {replay.processedCount}/{replay.totalQueue}
            </span>
          </button>
        )}

        <button
          type="button"
          onClick={() => isAdmin && onNavigate('response-approvals')}
          disabled={!isAdmin}
          className="hidden items-center gap-1.5 text-xs text-zinc-400 hover:text-zinc-200 disabled:cursor-default disabled:hover:text-zinc-400 lg:inline-flex"
        >
          <span
            className={`h-1.5 w-1.5 rounded-full ${
              settings.simulation_mode ? 'bg-emerald-500' : 'bg-amber-400'
            }`}
          />
          {settings.simulation_mode ? 'Simulation mode' : 'Lab blocking'}
        </button>

        <div className="relative hidden md:block">
          <Search
            className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-zinc-500"
            strokeWidth={1.75}
          />
          <input
            value={searchQuery}
            onChange={(e) => {
              onSearchChange(e.target.value);
              if (activePage !== 'events' && activePage !== 'alerts') {
                onNavigate('alerts');
              }
            }}
            placeholder="Search IP, category or ID"
            className="w-60 rounded-md border border-zinc-800 bg-[#111317] py-1.5 pl-8 pr-7 text-xs text-zinc-100 placeholder:text-zinc-600 focus:border-zinc-600 focus:outline-none"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => onSearchChange('')}
              aria-label="Clear search"
              className="absolute right-2 top-1/2 -translate-y-1/2 text-zinc-500 hover:text-zinc-200"
            >
              <X className="h-3.5 w-3.5" strokeWidth={1.75} />
            </button>
          )}
        </div>
      </div>
    </header>
  );
};
