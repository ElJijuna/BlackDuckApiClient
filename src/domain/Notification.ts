import type { BlackDuckMeta, BlackDuckPaginationParams } from './Pagination';

/**
 * Query parameters for listing notifications.
 */
export interface NotificationsParams extends BlackDuckPaginationParams {
  /**
   * Filter notifications.
   * Example: `filter=notificationType:VULNERABILITY`
   */
  filter?: string;
  /** ISO 8601 start date for filtering notifications */
  startDate?: string;
  /** ISO 8601 end date for filtering notifications */
  endDate?: string;
}

/**
 * A Black Duck system or user notification.
 *
 * Notifications are generated for events such as new vulnerabilities
 * in BOM components, policy violations, scan completions, etc.
 */
export interface BlackDuckNotification {
  /** Response metadata with the canonical URL */
  _meta: BlackDuckMeta;
  /**
   * Notification type (e.g. `'VULNERABILITY'`, `'POLICY_VIOLATION'`,
   * `'BOM_EDIT'`, `'PROJECT_VERSION'`, `'RULE_VIOLATION'`)
   */
  type: string;
  /** ISO 8601 timestamp when the notification was created */
  createdAt: string;
  /** Notification content payload — structure varies by notification type */
  content: Record<string, unknown>;
}
