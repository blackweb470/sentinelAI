export type UserRole = 'administrator' | 'analyst';

export type RiskLevel = 'low' | 'medium' | 'high' | 'critical';

export type AlertStatus = 'new' | 'investigating' | 'resolved' | 'false_positive';

export type ResponseActionType = 'flag' | 'block_test_source';

export type ResponseActionStatus =
  | 'proposed'
  | 'approved'
  | 'applied'
  | 'reverted'
  | 'rejected';

export type AttackCategory =
  | 'Normal'
  | 'DoS'
  | 'Exploits'
  | 'Reconnaissance'
  | 'Brute Force'
  | 'Fuzzers'
  | 'Backdoor'
  | 'Worms';

export type PageId =
  | 'dashboard'
  | 'import-replay'
  | 'events'
  | 'alerts'
  | 'response-approvals'
  | 'response-rules'
  | 'models'
  | 'users'
  | 'audit'
  | 'reports'
  | 'profile';

// Table 1: users
export interface User {
  id: string;
  username: string;
  email: string;
  password_hash: string; // Demo placeholder only (Phase 2 uses salted hash / Supabase Auth)
  role: UserRole;
  is_active: boolean;
  full_name: string;
  created_at: string;
  last_login: string | null;
}

// Table 2: data_sources
export interface DataSource {
  id: string;
  name: string;
  type: 'file_import' | 'replay';
  description: string;
  row_count: number;
  uploaded_by: string;
  created_at: string;
}

export interface FeatureContribution {
  feature: string;
  label: string;
  value: string | number;
  importance: number; // 0..1 contribution weight
  direction: 'risk_up' | 'risk_down';
}

// Table 3: events
export interface SecurityEvent {
  id: string;
  source_id: string;
  event_time: string;
  src_ip: string;
  dst_ip: string;
  protocol: string;
  dst_port: number;
  features: Record<string, string | number>;
  predicted_class: AttackCategory;
  risk_score: number; // 0.00 - 1.00
  top_features: FeatureContribution[];
  model_version_id: string;
  processed_at: string;
}

// Table 4: alerts
export interface Alert {
  id: string;
  event_id: string;
  risk_level: RiskLevel;
  risk_score: number;
  category: AttackCategory;
  src_ip: string;
  dst_ip: string;
  status: AlertStatus;
  assigned_to: string | null;
  summary: string;
  created_at: string;
  updated_at: string;
}

// Table 5: incident_notes
export interface IncidentNote {
  id: string;
  alert_id: string;
  user_id: string;
  author_name: string;
  note: string;
  created_at: string;
}

// Table 6: settings
export interface DetectionSettings {
  alert_threshold: number; // default 0.50
  high_risk_threshold: number; // default 0.80
  critical_threshold: number; // default 0.92
  simulation_mode: boolean; // NIST safe-use practice: start in simulation mode
  default_block_ttl_minutes: number;
  max_login_attempts: number;
}

// Table 7: response_rules
export interface ResponseRule {
  id: string;
  name: string;
  condition: {
    min_risk_score: number;
    category: AttackCategory | 'ANY';
  };
  action_type: ResponseActionType;
  enabled: boolean;
  created_by: string;
  created_at: string;
}

// Table 8: response_actions
export interface ResponseAction {
  id: string;
  alert_id: string;
  rule_id: string | null;
  action_type: ResponseActionType;
  target: string;
  reason: string;
  status: ResponseActionStatus;
  proposed_by: string;
  approved_by: string | null;
  simulated: boolean;
  created_at: string;
  applied_at: string | null;
  reverted_at: string | null;
}

// Table 9: blocked_sources
export interface BlockedSource {
  id: string;
  source_value: string;
  reason: string;
  action_id: string;
  active: boolean;
  simulated: boolean;
  created_at: string;
  expires_at: string;
}

// Table 10: model_versions
export interface ClassMetric {
  category: string;
  precision: number;
  recall: number;
  f1: number;
  support: number;
}

export interface ModelVersion {
  id: string;
  name: string;
  algorithm: string;
  training_data_note: string;
  metrics: {
    accuracy: number;
    precision: number;
    recall: number;
    f1_score: number;
    false_positive_rate: number;
    confusion_matrix: {
      labels: string[];
      rows: number[][];
    };
    per_class: ClassMetric[];
  };
  file_path: string;
  is_active: boolean;
  created_at: string;
}

// Table 11: audit_logs
export interface AuditLog {
  id: string;
  user_id: string | null;
  actor_name: string;
  action: string;
  object_type: string;
  object_id: string;
  details: Record<string, unknown>;
  created_at: string;
}

// Access requests (replaces public self-registration; reviewed by an Administrator)
export interface AccessRequest {
  id: string;
  full_name: string;
  email: string;
  username: string;
  requested_role: UserRole;
  reason: string;
  status: 'pending' | 'approved' | 'declined';
  created_at: string;
  reviewed_by: string | null;
  reviewed_at: string | null;
}

export interface ReplayState {
  running: boolean;
  paused: boolean;
  speed: 1 | 2 | 5;
  sourceId: string | null;
  processedCount: number;
  totalQueue: number;
  latestEvent: SecurityEvent | null;
}
