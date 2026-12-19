import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from 'react';
import {
  buildFeaturesForCategory,
  replayTemplates,
  seedActions,
  seedAlerts,
  seedAuditLogs,
  seedBlockedSources,
  seedDataSources,
  seedEvents,
  seedModels,
  seedNotes,
  seedRules,
  seedSettings,
  seedUsers,
} from '../data/seedData';
import {
  AccessRequest,
  Alert,
  AlertStatus,
  AttackCategory,
  AuditLog,
  BlockedSource,
  DataSource,
  DetectionSettings,
  IncidentNote,
  ModelVersion,
  ReplayState,
  ResponseAction,
  ResponseActionType,
  ResponseRule,
  RiskLevel,
  SecurityEvent,
  User,
  UserRole,
} from '../types';

export function computeRiskLevel(
  score: number,
  settings: DetectionSettings
): RiskLevel {
  if (score >= settings.critical_threshold) return 'critical';
  if (score >= settings.high_risk_threshold) return 'high';
  if (score >= settings.alert_threshold) return 'medium';
  return 'low';
}

interface LoginResult {
  ok: boolean;
  error?: string;
}

interface AppContextValue {
  // Auth
  currentUser: User | null;
  failedAttempts: number;
  lockedUntil: number | null;
  login: (username: string, password: string) => LoginResult;
  quickLogin: (role: UserRole) => void;
  logout: () => void;

  // Data (mirrors the 11 DB tables)
  users: User[];
  dataSources: DataSource[];
  events: SecurityEvent[];
  alerts: Alert[];
  notes: IncidentNote[];
  settings: DetectionSettings;
  rules: ResponseRule[];
  actions: ResponseAction[];
  blockedSources: BlockedSource[];
  models: ModelVersion[];
  auditLogs: AuditLog[];

  // Access requests
  accessRequests: AccessRequest[];
  submitAccessRequest: (req: {
    full_name: string;
    email: string;
    username: string;
    requested_role: UserRole;
    reason: string;
  }) => LoginResult;
  approveAccessRequest: (id: string, role: UserRole) => void;
  declineAccessRequest: (id: string) => void;

  // Replay state
  replay: ReplayState;
  startReplay: (sourceId: string) => void;
  togglePauseReplay: () => void;
  stopReplay: () => void;
  setReplaySpeed: (speed: 1 | 2 | 5) => void;

  // Services
  importCsvEvents: (fileName: string, rowCount: number) => void;
  updateAlertStatus: (alertId: string, status: AlertStatus) => void;
  assignAlert: (alertId: string, assignee: string) => void;
  addIncidentNote: (alertId: string, note: string) => void;
  proposeResponseAction: (
    alertId: string,
    actionType: ResponseActionType,
    target: string,
    reason: string
  ) => void;
  approveResponseAction: (actionId: string) => void;
  rejectResponseAction: (actionId: string) => void;
  revertResponseAction: (actionId: string) => void;
  updateSettings: (patch: Partial<DetectionSettings>) => void;
  createRule: (
    name: string,
    category: AttackCategory | 'ANY',
    minRiskScore: number,
    actionType: ResponseActionType
  ) => void;
  toggleRule: (ruleId: string) => void;
  deleteRule: (ruleId: string) => void;
  activateModel: (modelId: string) => void;
  createUser: (
    username: string,
    fullName: string,
    email: string,
    role: UserRole
  ) => void;
  toggleUserActive: (userId: string) => void;
  changeUserRole: (userId: string, role: UserRole) => void;
  updateProfile: (patch: { full_name: string; email: string }) => LoginResult;
  changePassword: (currentPwd: string, newPwd: string) => LoginResult;
}

const AppContext = createContext<AppContextValue | null>(null);

let idCounter = 2000;
const nextId = (prefix: string) => `${prefix}-${++idCounter}`;

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [failedAttempts, setFailedAttempts] = useState(0);
  const [lockedUntil, setLockedUntil] = useState<number | null>(null);

  const [users, setUsers] = useState<User[]>(seedUsers);
  const [dataSources, setDataSources] = useState<DataSource[]>(seedDataSources);
  const [events, setEvents] = useState<SecurityEvent[]>(seedEvents);
  const [alerts, setAlerts] = useState<Alert[]>(seedAlerts);
  const [notes, setNotes] = useState<IncidentNote[]>(seedNotes);
  const [settings, setSettings] = useState<DetectionSettings>(seedSettings);
  const [rules, setRules] = useState<ResponseRule[]>(seedRules);
  const [actions, setActions] = useState<ResponseAction[]>(seedActions);
  const [blockedSources, setBlockedSources] =
    useState<BlockedSource[]>(seedBlockedSources);
  const [models, setModels] = useState<ModelVersion[]>(seedModels);
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>(seedAuditLogs);
  const [accessRequests, setAccessRequests] = useState<AccessRequest[]>([
    {
      id: 'req-1',
      full_name: 'Chidi Okafor',
      email: 'chidi.okafor@iuo-soc.local',
      username: 'chidi.o',
      requested_role: 'analyst',
      reason: 'Final-year project team member; needs to review alerts during lab sessions.',
      status: 'pending',
      created_at: new Date(Date.now() - 50 * 60_000).toISOString(),
      reviewed_by: null,
      reviewed_at: null,
    },
  ]);

  const [replay, setReplay] = useState<ReplayState>({
    running: false,
    paused: false,
    speed: 1,
    sourceId: null,
    processedCount: 0,
    totalQueue: 24,
    latestEvent: null,
  });

  const appendAudit = useCallback(
    (
      action: string,
      objectType: string,
      objectId: string,
      details: Record<string, unknown>,
      actorOverride?: { id: string | null; name: string }
    ) => {
      const actor = actorOverride ?? {
        id: currentUser?.id ?? null,
        name: currentUser?.full_name ?? 'System',
      };
      const entry: AuditLog = {
        id: nextId('aud'),
        user_id: actor.id,
        actor_name: actor.name,
        action,
        object_type: objectType,
        object_id: objectId,
        details,
        created_at: new Date().toISOString(),
      };
      setAuditLogs((prev) => [entry, ...prev]);
    },
    [currentUser]
  );

  // authService
  const login = (username: string, password: string): LoginResult => {
    if (lockedUntil && Date.now() < lockedUntil) {
      const secs = Math.ceil((lockedUntil - Date.now()) / 1000);
      return {
        ok: false,
        error: `Account temporarily locked after repeated failures. Try again in ${secs}s.`,
      };
    }

    const found = users.find(
      (u) =>
        u.username.toLowerCase() === username.trim().toLowerCase() ||
        u.email.toLowerCase() === username.trim().toLowerCase()
    );

    if (!found || password.trim().length < 3) {
      const nextFails = failedAttempts + 1;
      setFailedAttempts(nextFails);
      appendAudit(
        'LOGIN_FAILED',
        'user',
        username || 'unknown',
        { attempts: nextFails },
        { id: null, name: username || 'Unknown User' }
      );
      if (nextFails >= settings.max_login_attempts) {
        const until = Date.now() + 30_000;
        setLockedUntil(until);
        appendAudit(
          'ACCOUNT_LOCKED',
          'user',
          username || 'unknown',
          { lock_seconds: 30, reason: 'max_failed_attempts' },
          { id: null, name: 'Security Guard' }
        );
        return {
          ok: false,
          error: `Locked for 30 seconds after ${settings.max_login_attempts} failed attempts.`,
        };
      }
      return {
        ok: false,
        error: `Invalid credentials (${nextFails}/${settings.max_login_attempts} attempts before lockout).`,
      };
    }

    if (!found.is_active) {
      appendAudit(
        'LOGIN_BLOCKED_DISABLED',
        'user',
        found.id,
        { username: found.username },
        { id: found.id, name: found.full_name }
      );
      return {
        ok: false,
        error: 'This account is disabled. Contact an Administrator.',
      };
    }

    setFailedAttempts(0);
    setLockedUntil(null);
    const updatedUser = { ...found, last_login: new Date().toISOString() };
    setUsers((prev) => prev.map((u) => (u.id === found.id ? updatedUser : u)));
    setCurrentUser(updatedUser);
    appendAudit(
      'LOGIN_SUCCESS',
      'user',
      found.id,
      { role: found.role },
      { id: found.id, name: found.full_name }
    );
    return { ok: true };
  };

  const quickLogin = (role: UserRole) => {
    const target = users.find((u) => u.role === role && u.is_active);
    if (!target) return;
    setFailedAttempts(0);
    setLockedUntil(null);
    const updated = { ...target, last_login: new Date().toISOString() };
    setUsers((prev) => prev.map((u) => (u.id === target.id ? updated : u)));
    setCurrentUser(updated);
    appendAudit(
      'LOGIN_SUCCESS',
      'user',
      target.id,
      { role: target.role, mode: 'demo_quick_signin' },
      { id: target.id, name: target.full_name }
    );
  };

  const logout = () => {
    if (currentUser) {
      appendAudit('LOGOUT', 'user', currentUser.id, {
        username: currentUser.username,
      });
    }
    setCurrentUser(null);
  };

  // Monitoring & Replay Engine simulation
  const settingsRef = useRef(settings);
  const rulesRef = useRef(rules);
  const modelsRef = useRef(models);
  settingsRef.current = settings;
  rulesRef.current = rules;
  modelsRef.current = models;

  const ingestSimulatedEvent = useCallback(
    (sourceId: string) => {
      const template =
        replayTemplates[Math.floor(Math.random() * replayTemplates.length)];
      const jitter = (Math.random() - 0.5) * 0.08;
      const riskScore = Math.max(
        0.04,
        Math.min(0.99, Number((template.risk_score + jitter).toFixed(2)))
      );
      const activeModel =
        modelsRef.current.find((m) => m.is_active) ?? modelsRef.current[0];

      const evt: SecurityEvent = {
        id: nextId('evt'),
        source_id: sourceId,
        event_time: new Date().toISOString(),
        src_ip: template.src_ip,
        dst_ip: template.dst_ip,
        protocol: template.protocol,
        dst_port: template.dst_port,
        features: {
          dur: Number((Math.random() * 4).toFixed(2)),
          proto: template.protocol.toLowerCase(),
          sbytes: Math.round(500 + riskScore * 45000),
          rate: Math.round(120 + riskScore * 90000),
          sttl: riskScore > 0.7 ? 254 : 64,
        },
        predicted_class: template.category,
        risk_score: riskScore,
        top_features: buildFeaturesForCategory(template.category, riskScore),
        model_version_id: activeModel.id,
        processed_at: new Date().toISOString(),
      };

      setEvents((prev) => [evt, ...prev.slice(0, 149)]);

      const curSettings = settingsRef.current;
      if (riskScore >= curSettings.alert_threshold && template.category !== 'Normal') {
        const level = computeRiskLevel(riskScore, curSettings);
        const alert: Alert = {
          id: nextId('alt'),
          event_id: evt.id,
          risk_level: level,
          risk_score: riskScore,
          category: template.category,
          src_ip: evt.src_ip,
          dst_ip: evt.dst_ip,
          status: 'new',
          assigned_to: null,
          summary: `[Replay] ${template.category} detected from ${evt.src_ip} → ${evt.dst_ip}:${evt.dst_port} (score ${riskScore.toFixed(2)}).`,
          created_at: evt.processed_at,
          updated_at: evt.processed_at,
        };
        setAlerts((prev) => [alert, ...prev]);

        // Check response rules -> propose only (never auto-block without admin approval!)
        const matchedRule = rulesRef.current.find(
          (r) =>
            r.enabled &&
            riskScore >= r.condition.min_risk_score &&
            (r.condition.category === 'ANY' ||
              r.condition.category === template.category)
        );
        if (matchedRule) {
          const action: ResponseAction = {
            id: nextId('act'),
            alert_id: alert.id,
            rule_id: matchedRule.id,
            action_type: matchedRule.action_type,
            target: evt.src_ip,
            reason: `Rule "${matchedRule.name}" suggested action at risk score ${riskScore.toFixed(2)}.`,
            status: 'proposed',
            proposed_by: 'Monitoring Engine',
            approved_by: null,
            simulated: curSettings.simulation_mode,
            created_at: evt.processed_at,
            applied_at: null,
            reverted_at: null,
          };
          setActions((prev) => [action, ...prev]);
        }
      }

      return evt;
    },
    []
  );

  useEffect(() => {
    if (!replay.running || replay.paused || !replay.sourceId) return;
    const intervalMs = Math.round(1800 / replay.speed);
    const timer = window.setInterval(() => {
      const evt = ingestSimulatedEvent(replay.sourceId!);
      setReplay((prev) => {
        const nextCount = prev.processedCount + 1;
        if (nextCount >= prev.totalQueue) {
          return {
            ...prev,
            running: false,
            paused: false,
            processedCount: nextCount,
            latestEvent: evt,
          };
        }
        return { ...prev, processedCount: nextCount, latestEvent: evt };
      });
    }, intervalMs);
    return () => window.clearInterval(timer);
  }, [replay.running, replay.paused, replay.speed, replay.sourceId, ingestSimulatedEvent]);

  const startReplay = (sourceId: string) => {
    setReplay((prev) => ({
      ...prev,
      running: true,
      paused: false,
      sourceId,
      processedCount: 0,
      totalQueue: 24,
      latestEvent: null,
    }));
    appendAudit('REPLAY_STARTED', 'data_source', sourceId, {
      speed: replay.speed,
      total_queue: 24,
    });
  };

  const togglePauseReplay = () => {
    setReplay((prev) => ({ ...prev, paused: !prev.paused }));
  };

  const stopReplay = () => {
    appendAudit('REPLAY_STOPPED', 'data_source', replay.sourceId ?? 'unknown', {
      processed: replay.processedCount,
    });
    setReplay((prev) => ({ ...prev, running: false, paused: false }));
  };

  const setReplaySpeed = (speed: 1 | 2 | 5) => {
    setReplay((prev) => ({ ...prev, speed }));
  };

  const importCsvEvents = (fileName: string, rowCount: number) => {
    const newSource: DataSource = {
      id: nextId('src'),
      name: fileName,
      type: 'file_import',
      description: `Administrator CSV import (${rowCount} rows validated).`,
      row_count: rowCount,
      uploaded_by: currentUser?.username ?? 'admin',
      created_at: new Date().toISOString(),
    };
    setDataSources((prev) => [newSource, ...prev]);
    // Immediately score 3 sample rows from the imported file
    for (let i = 0; i < 3; i++) ingestSimulatedEvent(newSource.id);
    appendAudit('DATA_IMPORTED', 'data_source', newSource.id, {
      file_name: fileName,
      row_count: rowCount,
    });
  };

  // alertsService
  const updateAlertStatus = (alertId: string, status: AlertStatus) => {
    setAlerts((prev) =>
      prev.map((a) =>
        a.id === alertId
          ? { ...a, status, updated_at: new Date().toISOString() }
          : a
      )
    );
    appendAudit('ALERT_STATUS_CHANGED', 'alert', alertId, { status });
  };

  const assignAlert = (alertId: string, assignee: string) => {
    setAlerts((prev) =>
      prev.map((a) =>
        a.id === alertId
          ? { ...a, assigned_to: assignee, updated_at: new Date().toISOString() }
          : a
      )
    );
    appendAudit('ALERT_ASSIGNED', 'alert', alertId, { assigned_to: assignee });
  };

  const addIncidentNote = (alertId: string, note: string) => {
    if (!note.trim()) return;
    const entry: IncidentNote = {
      id: nextId('note'),
      alert_id: alertId,
      user_id: currentUser?.id ?? 'unknown',
      author_name: currentUser?.full_name ?? 'Analyst',
      note: note.trim(),
      created_at: new Date().toISOString(),
    };
    setNotes((prev) => [...prev, entry]);
    appendAudit('INCIDENT_NOTE_ADDED', 'alert', alertId, {
      note_preview: note.trim().slice(0, 60),
    });
  };

  // responseService
  const proposeResponseAction = (
    alertId: string,
    actionType: ResponseActionType,
    target: string,
    reason: string
  ) => {
    const action: ResponseAction = {
      id: nextId('act'),
      alert_id: alertId,
      rule_id: null,
      action_type: actionType,
      target,
      reason: reason.trim() || 'Proposed during analyst alert investigation.',
      status: 'proposed',
      proposed_by: currentUser?.full_name ?? 'Analyst',
      approved_by: null,
      simulated: settings.simulation_mode,
      created_at: new Date().toISOString(),
      applied_at: null,
      reverted_at: null,
    };
    setActions((prev) => [action, ...prev]);
    appendAudit('RESPONSE_PROPOSED', 'response_action', action.id, {
      alert_id: alertId,
      target,
      action_type: actionType,
    });
  };

  const approveResponseAction = (actionId: string) => {
    const targetAction = actions.find((a) => a.id === actionId);
    if (!targetAction) return;
    const nowIso = new Date().toISOString();
    setActions((prev) =>
      prev.map((a) =>
        a.id === actionId
          ? {
              ...a,
              status: 'applied',
              approved_by: currentUser?.full_name ?? 'Administrator',
              applied_at: nowIso,
              simulated: settings.simulation_mode,
            }
          : a
      )
    );
    if (targetAction.action_type === 'block_test_source') {
      const expiresAt = new Date(
        Date.now() + settings.default_block_ttl_minutes * 60_000
      ).toISOString();
      const blk: BlockedSource = {
        id: nextId('blk'),
        source_value: targetAction.target,
        reason: targetAction.reason,
        action_id: actionId,
        active: true,
        simulated: settings.simulation_mode,
        created_at: nowIso,
        expires_at: expiresAt,
      };
      setBlockedSources((prev) => [blk, ...prev]);
    }
    appendAudit('RESPONSE_APPROVED', 'response_action', actionId, {
      target: targetAction.target,
      action_type: targetAction.action_type,
      simulated: settings.simulation_mode,
      ttl_minutes: settings.default_block_ttl_minutes,
    });
  };

  const rejectResponseAction = (actionId: string) => {
    setActions((prev) =>
      prev.map((a) =>
        a.id === actionId
          ? {
              ...a,
              status: 'rejected',
              approved_by: currentUser?.full_name ?? 'Administrator',
            }
          : a
      )
    );
    appendAudit('RESPONSE_REJECTED', 'response_action', actionId, {});
  };

  const revertResponseAction = (actionId: string) => {
    const nowIso = new Date().toISOString();
    setActions((prev) =>
      prev.map((a) =>
        a.id === actionId
          ? { ...a, status: 'reverted', reverted_at: nowIso }
          : a
      )
    );
    setBlockedSources((prev) =>
      prev.map((b) => (b.action_id === actionId ? { ...b, active: false } : b))
    );
    appendAudit('RESPONSE_REVERTED', 'response_action', actionId, {
      reverted_by: currentUser?.full_name ?? 'Administrator',
    });
  };

  // settingsService
  const updateSettings = (patch: Partial<DetectionSettings>) => {
    setSettings((prev) => ({ ...prev, ...patch }));
    appendAudit('SETTINGS_UPDATED', 'settings', 'global', patch);
  };

  const createRule = (
    name: string,
    category: AttackCategory | 'ANY',
    minRiskScore: number,
    actionType: ResponseActionType
  ) => {
    const rule: ResponseRule = {
      id: nextId('rule'),
      name: name.trim(),
      condition: { min_risk_score: minRiskScore, category },
      action_type: actionType,
      enabled: true,
      created_by: currentUser?.username ?? 'admin',
      created_at: new Date().toISOString(),
    };
    setRules((prev) => [rule, ...prev]);
    appendAudit('RULE_CREATED', 'response_rule', rule.id, {
      name: rule.name,
      category,
      min_risk_score: minRiskScore,
      action_type: actionType,
    });
  };

  const toggleRule = (ruleId: string) => {
    setRules((prev) =>
      prev.map((r) => (r.id === ruleId ? { ...r, enabled: !r.enabled } : r))
    );
    appendAudit('RULE_TOGGLED', 'response_rule', ruleId, {});
  };

  const deleteRule = (ruleId: string) => {
    setRules((prev) => prev.filter((r) => r.id !== ruleId));
    appendAudit('RULE_DELETED', 'response_rule', ruleId, {});
  };

  // modelsService
  const activateModel = (modelId: string) => {
    setModels((prev) =>
      prev.map((m) => ({ ...m, is_active: m.id === modelId }))
    );
    appendAudit('MODEL_ACTIVATED', 'model_version', modelId, {});
  };

  // userService
  const createUser = (
    username: string,
    fullName: string,
    email: string,
    role: UserRole
  ) => {
    const newUser: User = {
      id: nextId('usr'),
      username: username.trim().toLowerCase(),
      full_name: fullName.trim(),
      email: email.trim().toLowerCase(),
      password_hash: 'demo-salted-hash',
      role,
      is_active: true,
      created_at: new Date().toISOString(),
      last_login: null,
    };
    setUsers((prev) => [newUser, ...prev]);
    appendAudit('USER_CREATED', 'user', newUser.id, {
      username: newUser.username,
      role,
    });
  };

  // accessRequestService
  const submitAccessRequest = (req: {
    full_name: string;
    email: string;
    username: string;
    requested_role: UserRole;
    reason: string;
  }): LoginResult => {
    const username = req.username.trim().toLowerCase();
    const email = req.email.trim().toLowerCase();
    if (!req.full_name.trim() || !username || !email) {
      return { ok: false, error: 'Full name, email and username are required.' };
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return { ok: false, error: 'Enter a valid email address.' };
    }
    if (users.some((u) => u.username === username || u.email === email)) {
      return { ok: false, error: 'An account with this username or email already exists.' };
    }
    if (
      accessRequests.some(
        (r) => r.status === 'pending' && (r.username === username || r.email === email)
      )
    ) {
      return { ok: false, error: 'A request for this username or email is already pending.' };
    }
    const entry: AccessRequest = {
      id: nextId('req'),
      full_name: req.full_name.trim(),
      email,
      username,
      requested_role: req.requested_role,
      reason: req.reason.trim(),
      status: 'pending',
      created_at: new Date().toISOString(),
      reviewed_by: null,
      reviewed_at: null,
    };
    setAccessRequests((prev) => [entry, ...prev]);
    appendAudit(
      'ACCESS_REQUESTED',
      'access_request',
      entry.id,
      { username, requested_role: req.requested_role },
      { id: null, name: entry.full_name }
    );
    return { ok: true };
  };

  const approveAccessRequest = (id: string, role: UserRole) => {
    const req = accessRequests.find((r) => r.id === id);
    if (!req || req.status !== 'pending') return;
    createUser(req.username, req.full_name, req.email, role);
    setAccessRequests((prev) =>
      prev.map((r) =>
        r.id === id
          ? {
              ...r,
              status: 'approved',
              reviewed_by: currentUser?.full_name ?? 'Administrator',
              reviewed_at: new Date().toISOString(),
            }
          : r
      )
    );
    appendAudit('ACCESS_REQUEST_APPROVED', 'access_request', id, { role });
  };

  const declineAccessRequest = (id: string) => {
    setAccessRequests((prev) =>
      prev.map((r) =>
        r.id === id
          ? {
              ...r,
              status: 'declined',
              reviewed_by: currentUser?.full_name ?? 'Administrator',
              reviewed_at: new Date().toISOString(),
            }
          : r
      )
    );
    appendAudit('ACCESS_REQUEST_DECLINED', 'access_request', id, {});
  };

  const toggleUserActive = (userId: string) => {
    setUsers((prev) =>
      prev.map((u) =>
        u.id === userId ? { ...u, is_active: !u.is_active } : u
      )
    );
    appendAudit('USER_STATUS_TOGGLED', 'user', userId, {});
  };

  const changeUserRole = (userId: string, role: UserRole) => {
    setUsers((prev) =>
      prev.map((u) => (u.id === userId ? { ...u, role } : u))
    );
    appendAudit('USER_ROLE_CHANGED', 'user', userId, { role });
  };

  const updateProfile = (patch: { full_name: string; email: string }): LoginResult => {
    if (!currentUser) return { ok: false, error: 'Not signed in.' };
    const full_name = patch.full_name.trim();
    const email = patch.email.trim().toLowerCase();
    if (!full_name || !email) {
      return { ok: false, error: 'Full name and email are required.' };
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return { ok: false, error: 'Enter a valid email address.' };
    }
    const updated = { ...currentUser, full_name, email };
    setCurrentUser(updated);
    setUsers((prev) => prev.map((u) => (u.id === currentUser.id ? updated : u)));
    appendAudit('PROFILE_UPDATED', 'user', currentUser.id, { full_name, email });
    return { ok: true };
  };

  const changePassword = (currentPwd: string, newPwd: string): LoginResult => {
    if (!currentUser) return { ok: false, error: 'Not signed in.' };
    if (currentPwd.trim().length < 3) {
      return { ok: false, error: 'Enter your current password.' };
    }
    if (newPwd.trim().length < 8) {
      return { ok: false, error: 'New password must be at least 8 characters.' };
    }
    appendAudit('PASSWORD_CHANGED', 'user', currentUser.id, {});
    return { ok: true };
  };

  return (
    <AppContext.Provider
      value={{
        currentUser,
        failedAttempts,
        lockedUntil,
        login,
        quickLogin,
        logout,
        users,
        dataSources,
        events,
        alerts,
        notes,
        settings,
        rules,
        actions,
        blockedSources,
        models,
        auditLogs,
        accessRequests,
        submitAccessRequest,
        approveAccessRequest,
        declineAccessRequest,
        replay,
        startReplay,
        togglePauseReplay,
        stopReplay,
        setReplaySpeed,
        importCsvEvents,
        updateAlertStatus,
        assignAlert,
        addIncidentNote,
        proposeResponseAction,
        approveResponseAction,
        rejectResponseAction,
        revertResponseAction,
        updateSettings,
        createRule,
        toggleRule,
        deleteRule,
        activateModel,
        createUser,
        toggleUserActive,
        changeUserRole,
        updateProfile,
        changePassword,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
};
