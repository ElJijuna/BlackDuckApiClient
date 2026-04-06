import type { BlackDuckMeta, BlackDuckPaginationParams } from './Pagination';

/**
 * Query parameters for listing project versions.
 */
export interface ProjectVersionsParams extends BlackDuckPaginationParams {
  /**
   * Filter versions by name (substring match).
   * Example: `q=versionName:1.0`
   */
  q?: string;
  /** Sort field and direction */
  sort?: string;
}

/**
 * Development phase of a project version.
 */
export type BlackDuckVersionPhase =
  | 'PLANNING'
  | 'DEVELOPMENT'
  | 'RELEASED'
  | 'DEPRECATED'
  | 'ARCHIVED';

/**
 * Distribution type of a project version.
 */
export type BlackDuckVersionDistribution =
  | 'EXTERNAL'
  | 'SAAS'
  | 'INTERNAL'
  | 'OPEN_SOURCE';

/**
 * A brief license reference embedded in project version responses.
 */
export interface BlackDuckVersionLicenseRef {
  /** URL of the license resource */
  license: string;
  /** License display name */
  name?: string;
  /** License ownership type */
  ownership?: string;
  /** Code sharing model */
  codeSharing?: string;
  /** Human-readable license display string */
  licenseDisplay?: string;
}

/**
 * License information embedded in a project version.
 */
export interface BlackDuckVersionLicense {
  /** License type: `'DISJUNCTIVE'`, `'CONJUNCTIVE'`, or `'INDIVIDUAL'` */
  type: string;
  /** List of licenses (for compound license expressions) */
  licenses?: BlackDuckVersionLicenseRef[];
  /** Human-readable license display string */
  licenseDisplay?: string;
}

/**
 * A version of a Black Duck project.
 *
 * Each version corresponds to a specific scan or release of a codebase.
 */
export interface BlackDuckProjectVersion {
  /** Response metadata with the canonical URL */
  _meta: BlackDuckMeta;
  /** Version display name (e.g. `'1.0.0'`) */
  versionName: string;
  /** Development phase */
  phase: BlackDuckVersionPhase;
  /** Distribution type */
  distribution: BlackDuckVersionDistribution;
  /** License information for this version */
  license?: BlackDuckVersionLicense;
  /** Optional nickname for this version */
  nickname?: string;
  /** Optional release notes */
  releaseComments?: string;
  /** ISO 8601 date when this version was released */
  releasedOn?: string;
  /** ISO 8601 timestamp when settings were last updated */
  settingUpdatedAt?: string;
  /** Source type (e.g. `'CUSTOM'`) */
  source?: string;
  /** ISO 8601 timestamp when the version was created */
  createdAt?: string;
  /** Username who created the version */
  createdBy?: string;
  /** Display name of the user who created the version */
  createdByUser?: string;
  /** Username who last updated version settings */
  settingUpdatedBy?: string;
  /** Display name of the user who last updated version settings */
  settingUpdatedByUser?: string;
}

/**
 * Risk counts by severity for a single risk category.
 */
export interface BlackDuckRiskCounts {
  /** Number of critical-risk items */
  CRITICAL: number;
  /** Number of high-risk items */
  HIGH: number;
  /** Number of medium-risk items */
  MEDIUM: number;
  /** Number of low-risk items */
  LOW: number;
  /** Number of items with OK/no risk */
  OK: number;
  /** Number of items with unknown risk */
  UNKNOWN: number;
}

/**
 * The aggregated risk profile for a project version,
 * broken down by risk category and severity.
 */
export interface BlackDuckRiskProfile {
  /** Response metadata with the canonical URL */
  _meta: BlackDuckMeta;
  /** Risk counts per category */
  categories: {
    /** Vulnerability risk counts */
    VULNERABILITY?: BlackDuckRiskCounts;
    /** License risk counts */
    LICENSE?: BlackDuckRiskCounts;
    /** Operational risk counts */
    OPERATIONAL?: BlackDuckRiskCounts;
    /** Activity (component age/health) risk counts */
    ACTIVITY?: BlackDuckRiskCounts;
    /** Version risk counts */
    VERSION?: BlackDuckRiskCounts;
  };
}

/**
 * Policy status for a single policy evaluation state.
 */
export interface BlackDuckPolicyStatusCount {
  /** The policy evaluation state */
  name: 'IN_VIOLATION' | 'IN_VIOLATION_OVERRIDDEN' | 'NOT_IN_VIOLATION';
  /** Number of components in this state */
  value: number;
}

/**
 * The overall policy status for a project version.
 */
export interface BlackDuckPolicyStatus {
  /** Response metadata with the canonical URL */
  _meta: BlackDuckMeta;
  /** Overall policy evaluation result */
  overallStatus: 'IN_VIOLATION' | 'IN_VIOLATION_OVERRIDDEN' | 'NOT_IN_VIOLATION';
  /** ISO 8601 timestamp when the policy status was last evaluated */
  updatedAt?: string;
  /** Counts of components per policy evaluation state */
  componentVersionStatusCounts?: BlackDuckPolicyStatusCount[];
}
