import React from 'react';
import {
  AlertStatus,
  ResponseActionStatus,
  RiskLevel,
  UserRole,
} from '../types';

const Dot: React.FC<{ className: string }> = ({ className }) => (
  <span className={`h-1.5 w-1.5 shrink-0 rounded-full ${className}`} />
);

const Chip: React.FC<{ dot: string; children: React.ReactNode }> = ({
  dot,
  children,
}) => (
  <span className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-md border border-zinc-800 bg-zinc-900/60 px-1.5 py-0.5 text-[11px] font-medium text-zinc-300">
    <Dot className={dot} />
    {children}
  </span>
);

const RISK_DOT: Record<RiskLevel, string> = {
  critical: 'bg-red-500',
  high: 'bg-orange-500',
  medium: 'bg-amber-400',
  low: 'bg-zinc-500',
};

export const RiskBadge: React.FC<{ level: RiskLevel }> = ({ level }) => (
  <span className="inline-flex items-center gap-1.5 whitespace-nowrap text-xs font-medium capitalize text-zinc-200">
    <Dot className={RISK_DOT[level]} />
    {level}
  </span>
);

export const StatusBadge: React.FC<{ status: AlertStatus }> = ({ status }) => {
  const map: Record<AlertStatus, { label: string; dot: string }> = {
    new: { label: 'New', dot: 'bg-blue-400' },
    investigating: { label: 'Investigating', dot: 'bg-amber-400' },
    resolved: { label: 'Resolved', dot: 'bg-emerald-500' },
    false_positive: { label: 'False positive', dot: 'bg-zinc-500' },
  };
  return <Chip dot={map[status].dot}>{map[status].label}</Chip>;
};

export const ActionStatusBadge: React.FC<{ status: ResponseActionStatus }> = ({
  status,
}) => {
  const dot: Record<ResponseActionStatus, string> = {
    proposed: 'bg-amber-400',
    approved: 'bg-blue-400',
    applied: 'bg-emerald-500',
    reverted: 'bg-zinc-500',
    rejected: 'bg-red-500',
  };
  return (
    <Chip dot={dot[status]}>
      <span className="capitalize">{status}</span>
    </Chip>
  );
};

export const RoleBadge: React.FC<{ role: UserRole }> = ({ role }) => (
  <span className="inline-flex items-center rounded-md border border-zinc-800 px-1.5 py-0.5 text-[11px] font-medium text-zinc-400">
    {role === 'administrator' ? 'Administrator' : 'Analyst'}
  </span>
);
