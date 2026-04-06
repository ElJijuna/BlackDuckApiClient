import type { BlackDuckMeta, BlackDuckPaginationParams } from './Pagination';

/**
 * Query parameters for listing components from the KB (Knowledge Base).
 */
export interface ComponentsParams extends BlackDuckPaginationParams {
  /**
   * Full-text search query (e.g. `q=log4j`).
   */
  q?: string;
  /** Sort field and direction */
  sort?: string;
}

/**
 * Query parameters for listing component versions.
 */
export interface ComponentVersionsParams extends BlackDuckPaginationParams {
  /**
   * Filter versions by name (e.g. `q=versionName:2.0`).
   */
  q?: string;
  /** Sort field and direction */
  sort?: string;
}

/**
 * A component from the Black Duck Knowledge Base (KB).
 *
 * KB components represent open source packages and their metadata.
 */
export interface BlackDuckComponent {
  /** Response metadata with the canonical URL */
  _meta: BlackDuckMeta;
  /** Component display name */
  name: string;
  /** Optional component description */
  description?: string;
  /** Primary programming language */
  primaryLanguage?: string;
  /** Tags associated with this component */
  tags?: string[];
  /** Approval status in the KB */
  approvalStatus?: string;
  /** Component homepage URL */
  homepage?: string;
  /** URLs of additional websites for this component */
  additionalHomepages?: string[];
}

/**
 * A specific version of a KB component.
 */
export interface BlackDuckComponentVersion {
  /** Response metadata with the canonical URL */
  _meta: BlackDuckMeta;
  /** Version display name (e.g. `'2.17.1'`) */
  versionName: string;
  /** ISO 8601 date when this version was released */
  releasedOn?: string;
  /** License information */
  license?: {
    type: string;
    licenseDisplay?: string;
    licenses?: Array<{ license: string; name?: string; ownership?: string }>;
  };
  /** Operational risk level: `'HIGH'`, `'MEDIUM'`, `'LOW'`, `'OK'`, `'UNKNOWN'` */
  operationalRisk?: string;
  /** Vulnerability risk level */
  vulnerabilityRisk?: string;
  /** License risk level */
  licenseRisk?: string;
  /** Activity risk level */
  activityRisk?: string;
}
