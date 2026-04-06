import type { BlackDuckMeta, BlackDuckPaginationParams } from './Pagination';

/**
 * Query parameters for listing licenses.
 */
export interface LicensesParams extends BlackDuckPaginationParams {
  /**
   * Filter licenses (e.g. `q=name:MIT`).
   */
  q?: string;
  /** Sort field and direction */
  sort?: string;
}

/**
 * A software license from the Black Duck Knowledge Base.
 */
export interface BlackDuckLicense {
  /** Response metadata with the canonical URL */
  _meta: BlackDuckMeta;
  /** License display name (e.g. `'Apache License 2.0'`) */
  name: string;
  /** License ownership model (e.g. `'OPEN_SOURCE'`, `'PROPRIETARY'`) */
  ownership?: string;
  /**
   * Code sharing obligation:
   * - `'PERMISSIVE'` — no sharing required
   * - `'WEAK_COPYLEFT'` — only modifications must be shared
   * - `'STRONG_COPYLEFT'` — all linked code must be shared
   * - `'NETWORK_COPYLEFT'` — SaaS use triggers sharing obligation
   */
  codeSharing?: string;
  /** License family name (e.g. `'Apache'`, `'GPL'`) */
  familyName?: string;
  /** SPDX identifier (e.g. `'Apache-2.0'`, `'MIT'`) */
  spdxId?: string;
  /** Source of the license data */
  licenseSource?: string;
  /** Whether the license text can be customized */
  customizationEnabled?: boolean;
  /** URL of the parent license resource (for derived licenses) */
  parentLicense?: string;
}
