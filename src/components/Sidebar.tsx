import React from 'react';
import {
  Activity,
  Bell,
  ChevronsLeft,
  ChevronsRight,
  ClipboardCheck,
  Cpu,
  FileText,
  LayoutGrid,
  Power,
  ScrollText,
  SlidersHorizontal,
  Upload,
  Users,
} from 'lucide-react';
import { PageId } from '../types';
import { useApp } from '../services/store';
import { BrandLogo } from './BrandLogo';

interface NavItem {
  id: PageId;
  label: string;
  icon: React.FC<{ className?: string; strokeWidth?: number }>;
  adminOnly?: boolean;
  group: 'Monitor' | 'Respond' | 'Manage';
}

const NAV_ITEMS: NavItem[] = [
  { id: 'dashboard', label: 'Overview', icon: LayoutGrid, group: 'Monitor' },
  { id: 'alerts', label: 'Alerts', icon: Bell, group: 'Monitor' },
  { id: 'events', label: 'Events', icon: Activity, group: 'Monitor' },
  { id: 'import-replay', label: 'Import & Replay', icon: Upload, adminOnly: true, group: 'Monitor' },
  { id: 'response-approvals', label: 'Approvals', icon: ClipboardCheck, adminOnly: true, group: 'Respond' },
  { id: 'response-rules', label: 'Rules & Thresholds', icon: SlidersHorizontal, adminOnly: true, group: 'Respond' },
  { id: 'models', label: 'Models', icon: Cpu, adminOnly: true, group: 'Manage' },
  { id: 'users', label: 'Users', icon: Users, adminOnly: true, group: 'Manage' },
  { id: 'audit', label: 'Audit Log', icon: ScrollText, adminOnly: true, group: 'Manage' },
  { id: 'reports', label: 'Reports', icon: FileText, group: 'Manage' },
];

export const Sidebar: React.FC<{
  activePage: PageId;
  onNavigate: (page: PageId) => void;
  collapsed: boolean;
  onToggleCollapse: () => void;
}> = ({ activePage, onNavigate, collapsed, onToggleCollapse }) => {
  const { currentUser, logout, alerts, actions, accessRequests, replay } = useApp();
  const isAdmin = currentUser?.role === 'administrator';

  const counts: Partial<Record<PageId, number>> = {
    alerts: alerts.filter((a) => a.status === 'new').length,
    'response-approvals': actions.filter((a) => a.status === 'proposed').length,
    users: accessRequests.filter((r) => r.status === 'pending').length,
  };

  const groups: NavItem['group'][] = ['Monitor', 'Respond', 'Manage'];
  const streaming = replay.running && !replay.paused;

  const initials = (currentUser?.full_name ?? 'U')
    .split(' ')
    .filter((p) => /^[A-Za-z]/.test(p))
    .slice(0, 2)
    .map((p) => p[0])
    .join('')
    .toUpperCase();

  return (
    <aside
      className={`flex shrink-0 flex-col border-r border-zinc-800/80 bg-[#0d0e11] transition-[width] duration-150 ${
        collapsed ? 'w-[60px]' : 'w-[232px]'
      }`}
    >
      {/* Brand header */}
      <div className="flex h-14 items-center justify-between border-b border-zinc-800/80 px-4">
        <button
          onClick={() => onNavigate('dashboard')}
          className="min-w-0 text-left focus:outline-none"
          title="Sentinel Overview"
        >
          <BrandLogo compact={collapsed} subtitle="Threat Detection" />
        </button>
        {!collapsed && (
          <button
            onClick={onToggleCollapse}
            aria-label="Collapse sidebar"
            className="rounded-md p-1 text-zinc-500 hover:bg-zinc-800/50 hover:text-zinc-200"
          >
            <ChevronsLeft className="h-4 w-4" strokeWidth={1.75} />
          </button>
        )}
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto px-2 py-3">
        {collapsed && (
          <button
            onClick={onToggleCollapse}
            aria-label="Expand sidebar"
            className="mb-3 flex w-full items-center justify-center rounded-md py-1.5 text-zinc-500 hover:bg-zinc-800/50 hover:text-zinc-200"
          >
            <ChevronsRight className="h-4 w-4" strokeWidth={1.75} />
          </button>
        )}

        {groups.map((group) => {
          const items = NAV_ITEMS.filter(
            (i) => i.group === group && (!i.adminOnly || isAdmin)
          );
          if (!items.length) return null;
          return (
            <div key={group} className="mb-4">
              {!collapsed && (
                <div className="px-2.5 pb-1.5 text-[11px] font-medium text-zinc-500">
                  {group}
                </div>
              )}
              {items.map((item) => {
                const Icon = item.icon;
                const active = activePage === item.id;
                const count = counts[item.id] ?? 0;
                return (
                  <button
                    key={item.id}
                    onClick={() => onNavigate(item.id)}
                    title={collapsed ? item.label : undefined}
                    className={`mb-0.5 flex w-full items-center gap-2.5 rounded-md px-2.5 py-1.5 text-[13px] transition-colors ${
                      active
                        ? 'bg-zinc-800/70 text-zinc-50'
                        : 'text-zinc-400 hover:bg-zinc-800/40 hover:text-zinc-200'
                    }`}
                  >
                    <Icon
                      className={`h-4 w-4 shrink-0 ${
                        active ? 'text-zinc-100' : 'text-zinc-500'
                      }`}
                      strokeWidth={1.75}
                    />
                    {!collapsed && (
                      <>
                        <span className="truncate">{item.label}</span>
                        {count > 0 && (
                          <span className="ml-auto text-[11px] tabular-nums text-zinc-500">
                            {count}
                          </span>
                        )}
                      </>
                    )}
                  </button>
                );
              })}
            </div>
          );
        })}
      </nav>

      {/* Bottom: Engine status + Profile link + Sign out */}
      <div className="border-t border-zinc-800/80 p-2 space-y-1">
        {!collapsed && (
          <div className="flex items-center gap-2 px-2.5 py-1 text-[11px] text-zinc-500">
            <span
              className={`h-1.5 w-1.5 rounded-full ${
                streaming ? 'bg-blue-400' : 'bg-emerald-500'
              }`}
            />
            {streaming ? 'Engine processing replay' : 'Engine idle'}
          </div>
        )}

        {currentUser && (
          <button
            onClick={() => onNavigate('profile')}
            title={collapsed ? `${currentUser.username} (Profile)` : 'Open profile'}
            className={`flex w-full items-center gap-2.5 rounded-md px-2 py-1.5 text-left transition-colors ${
              activePage === 'profile'
                ? 'bg-zinc-800/70 text-zinc-50'
                : 'text-zinc-300 hover:bg-zinc-800/40'
            }`}
          >
            <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md border border-zinc-700/80 bg-zinc-900 text-[11px] font-semibold text-zinc-200">
              {initials || 'U'}
            </div>
            {!collapsed && (
              <div className="min-w-0 leading-tight">
                <div className="truncate text-xs font-medium text-zinc-100">
                  {currentUser.username}
                </div>
                <div className="truncate text-[11px] text-zinc-500">
                  {currentUser.role === 'administrator' ? 'Administrator' : 'Analyst'}
                </div>
              </div>
            )}
          </button>
        )}

        <button
          onClick={logout}
          title={collapsed ? 'Sign out' : undefined}
          className="flex w-full items-center gap-2.5 rounded-md px-2.5 py-1.5 text-xs text-zinc-500 transition-colors hover:bg-zinc-800/40 hover:text-red-300"
        >
          <Power className="h-3.5 w-3.5 shrink-0" strokeWidth={1.75} />
          {!collapsed && <span>Sign out</span>}
        </button>
      </div>
    </aside>
  );
};
