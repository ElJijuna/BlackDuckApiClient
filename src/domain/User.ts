import type { BlackDuckMeta, BlackDuckPaginationParams } from './Pagination';

/**
 * Query parameters for listing users.
 */
export interface UsersParams extends BlackDuckPaginationParams {
  /**
   * Filter users (e.g. `q=userName:john`).
   */
  q?: string;
  /** Sort field and direction */
  sort?: string;
}

/**
 * A Black Duck user account.
 */
export interface BlackDuckUser {
  /** Response metadata with the canonical URL */
  _meta: BlackDuckMeta;
  /** Login username */
  userName: string;
  /** First name */
  firstName?: string;
  /** Last name */
  lastName?: string;
  /** Email address */
  email?: string;
  /** Whether the account is active */
  active?: boolean;
  /** Account type (e.g. `'INTERNAL'`, `'EXTERNAL'`) */
  type?: string;
  /** Display name */
  displayName?: string;
}
