import type { BlackDuckMeta, BlackDuckPaginationParams } from './Pagination';

/**
 * Query parameters for listing BOM (Bill of Materials) components.
 */
export interface BomComponentsParams extends BlackDuckPaginationParams {
  /**
   * Filter components (e.g. `q=componentName:log4j`).
   */
  q?: string;
  /** Sort field and direction */
  sort?: string;
  /** Comma-separated list of fields to filter by */
  filter?: string;
}

/**
 * A license associated with a BOM component.
 */
export interface BlackDuckBomComponentLicense {
  /** License type: `'DISJUNCTIVE'`, `'CONJUNCTIVE'`, or `'INDIVIDUAL'` */
  type: string;
  /** URL of the license resource */
  license?: string;
  /** License display name */
  licenseDisplay?: string;
  /** License ownership model */
  ownership?: string;
  /** Code sharing model */
  codeSharing?: string;
  /** Nested licenses for compound expressions */
  licenses?: BlackDuckBomComponentLicense[];
}

/**
 * An origin (match source) for a BOM component.
 */
export interface BlackDuckOrigin {
  /** URL of the origin resource */
  origin?: string;
  /** External namespace (e.g. `'maven'`, `'npm'`, `'nuget'`) */
  externalNamespace?: string;
  /** External package identifier */
  externalId?: string;
  /** Name of the origin */
  name?: string;
}

/**
 * Activity data for a BOM component (community health metrics).
 */
export interface BlackDuckActivityData {
  /** ISO 8601 date of the last project commit */
  lastCommitDate?: string;
  /** Total number of contributors */
  contributorCount?: number;
  /** Number of commits in the past 12 months */
  commitCount12Month?: number;
  /** Number of contributors in the past 12 months */
  contributorCount12Month?: number;
  /** Number of recent closed issues */
  recentClosedIssueCount?: number;
}

/**
 * Aggregated risk counts for a single risk dimension of a BOM component.
 */
export interface BlackDuckBomRiskItem {
  /** Number of high-risk findings */
  HIGH: number;
  /** Number of medium-risk findings */
  MEDIUM: number;
  /** Number of low-risk findings */
  LOW: number;
  /** Number of OK/no-risk findings */
  OK: number;
  /** Number of unknown-risk findings */
  UNKNOWN: number;
}

/**
 * Vulnerability with its current remediation status, embedded in a BOM component.
 */
export interface BlackDuckVulnerabilityWithRemediation {
  /** CVE or BDSA vulnerability identifier */
  vulnerabilityName: string;
  /** Vulnerability description */
  description?: string;
  /** Base CVSS score */
  baseScore?: number;
  /** Calculated overall score (may include overrides) */
  overallScore?: number;
  /** CVSS exploitability sub-score */
  exploitabilitySubscore?: number;
  /** CVSS impact sub-score */
  impactSubscore?: number;
  /** Vulnerability data source (e.g. `'NVD'`, `'BDSA'`) */
  source?: string;
  /** Severity classification */
  severity?: 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW';
  /** Current remediation status */
  remediationStatus?:
    | 'NEW'
    | 'TRIAGED'
    | 'REMEDIATION_REQUIRED'
    | 'REMEDIATION_COMPLETE'
    | 'MITIGATED'
    | 'IGNORED'
    | 'DUPLICATE'
    | 'PATCHED';
  /** CWE identifier */
  cweId?: string;
  /** ISO 8601 date when the vulnerability was published */
  publishedDate?: string;
  /** ISO 8601 date when the vulnerability data was last updated */
  updatedDate?: string;
  /** ISO 8601 timestamp when remediation was created */
  remediationCreatedAt?: string;
  /** ISO 8601 timestamp when remediation was last updated */
  remediationUpdatedAt?: string;
  /** Username who created the remediation */
  remediationCreatedBy?: string;
  /** Username who last updated the remediation */
  remediationUpdatedBy?: string;
  /** Optional remediation comment */
  remediationComment?: string;
}

/**
 * A component in a project version's Bill of Materials (BOM).
 */
export interface BlackDuckBomComponent {
  /** Response metadata with the canonical URL */
  _meta: BlackDuckMeta;
  /** Component display name */
  componentName: string;
  /** Component version display name */
  componentVersionName?: string;
  /** URL of the component resource */
  component: string;
  /** URL of the component version resource */
  componentVersion?: string;
  /** ISO 8601 date when this component version was released */
  releasedOn?: string;
  /** Licenses associated with this BOM entry */
  licenses: BlackDuckBomComponentLicense[];
  /** Origins (match sources) for this BOM entry */
  origins: BlackDuckOrigin[];
  /** Policy evaluation status */
  policyStatus: 'IN_VIOLATION' | 'IN_VIOLATION_OVERRIDDEN' | 'NOT_IN_VIOLATION';
  /** Manual review/approval status */
  approvalStatus: 'APPROVED' | 'REJECTED' | 'NOT_REVIEWED';
  /** Community activity data */
  activityData?: BlackDuckActivityData;
  /** Manual review status */
  reviewStatus?: string;
  /** Activity (community health) risk profile */
  activityRiskProfile?: BlackDuckBomRiskItem;
  /** License risk profile */
  licenseRiskProfile?: BlackDuckBomRiskItem;
  /** Operational risk profile */
  operationalRiskProfile?: BlackDuckBomRiskItem;
  /** Version risk profile */
  versionRiskProfile?: BlackDuckBomRiskItem;
  /** Vulnerability risk profile */
  vulnerabilityRiskProfile?: BlackDuckBomRiskItem;
}

/**
 * A BOM component that has at least one known vulnerability.
 */
export interface BlackDuckVulnerableBomComponent {
  /** Response metadata with the canonical URL */
  _meta: BlackDuckMeta;
  /** Component display name */
  componentName: string;
  /** Component version display name */
  componentVersionName?: string;
  /** URL of the component resource */
  component: string;
  /** URL of the component version resource */
  componentVersion?: string;
  /** The vulnerability associated with this BOM entry, including remediation state */
  vulnerabilityWithRemediation: BlackDuckVulnerabilityWithRemediation;
  /** Licenses associated with this BOM entry */
  licenses?: BlackDuckBomComponentLicense[];
  /** Origins for this BOM entry */
  origins?: BlackDuckOrigin[];
}
