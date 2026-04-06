import type { BlackDuckMeta, BlackDuckPaginationParams } from './Pagination';

/**
 * Query parameters for listing code locations (scans).
 */
export interface CodeLocationsParams extends BlackDuckPaginationParams {
  /**
   * Filter code locations (e.g. `q=name:my-scan`).
   */
  q?: string;
  /** Sort field and direction */
  sort?: string;
}

/**
 * Query parameters for listing scan summaries.
 */
export interface ScanSummariesParams extends BlackDuckPaginationParams {
  /** Sort field and direction */
  sort?: string;
}

/**
 * A Black Duck code location (scan target).
 *
 * Code locations represent individual scans (e.g., a specific repository branch
 * or build artifact) and are mapped to a project version.
 */
export interface BlackDuckCodeLocation {
  /** Response metadata with the canonical URL */
  _meta: BlackDuckMeta;
  /** Code location display name */
  name: string;
  /**
   * Scan type (e.g. `'BDS_NAMEDUSER_SIGNATURE'`, `'PACKAGE_MANAGER'`,
   * `'BINARY'`, `'SOURCE'`, `'SNIPPET'`)
   */
  type?: string;
  /** URL of the scanned source (e.g. a source repository URL) */
  url?: string;
  /** URL of the project version this code location is mapped to */
  mappedProjectVersion?: string;
  /** ISO 8601 timestamp when the code location was created */
  createdAt?: string;
  /** ISO 8601 timestamp when the code location was last updated */
  updatedAt?: string;
  /** Current indexing status */
  indexing?: {
    /** Indexing status (e.g. `'COMPLETE'`, `'ERROR'`, `'IN_PROGRESS'`) */
    status?: string;
  };
}

/**
 * Status values for a scan summary.
 */
export type BlackDuckScanStatus =
  | 'UNSTARTED'
  | 'SCANNING'
  | 'SAVING'
  | 'COMPLETE'
  | 'CANCELLED'
  | 'CLONED'
  | 'ERROR_SCANNING'
  | 'ERROR_SAVING';

/**
 * A summary of a single scan run for a code location.
 */
export interface BlackDuckScanSummary {
  /** Response metadata with the canonical URL */
  _meta: BlackDuckMeta;
  /** Current scan status */
  status: BlackDuckScanStatus;
  /** ISO 8601 timestamp when the scan was created */
  createdAt?: string;
  /** ISO 8601 timestamp when the scan was last updated */
  updatedAt?: string;
  /** Number of scan errors */
  numberOfErrors?: number;
}
