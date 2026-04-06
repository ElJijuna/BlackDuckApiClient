import type { BlackDuckMeta } from './Pagination';

/**
 * A Black Duck role defining a set of permissions.
 */
export interface BlackDuckRole {
  /** Response metadata with the canonical URL */
  _meta: BlackDuckMeta;
  /** Role display name */
  name: string;
  /** Role description */
  description?: string;
  /**
   * Role scope:
   * - `'GLOBAL'` — system-wide role
   * - `'PROJECT'` — project-scoped role
   */
  scope?: string;
}
