import type { BlackDuckMeta, BlackDuckPaginationParams } from './Pagination';

/**
 * Query parameters for listing policy rules.
 */
export interface PolicyRulesParams extends BlackDuckPaginationParams {
  /**
   * Filter policy rules (e.g. `q=name:my-rule`).
   */
  q?: string;
  /** Sort field and direction */
  sort?: string;
}

/**
 * Severity levels for policy rules.
 */
export type BlackDuckPolicySeverity =
  | 'BLOCKER'
  | 'CRITICAL'
  | 'MAJOR'
  | 'MINOR'
  | 'TRIVIAL'
  | 'UNSPECIFIED';

/**
 * An operand in a policy rule condition expression.
 */
export interface BlackDuckPolicyExpressionValue {
  /** The value to match against */
  value?: string;
  /** Display name of the value */
  name?: string;
}

/**
 * A single condition in a policy rule expression.
 */
export interface BlackDuckPolicyCondition {
  /** The attribute being evaluated (e.g. `'LICENSE_RISK_PROFILE'`) */
  parameters?: {
    name: string;
    value: string;
  };
  /** The comparison operator (e.g. `'EQ'`, `'IN'`) */
  operator?: string;
  /** Values to compare against */
  values?: BlackDuckPolicyExpressionValue[];
}

/**
 * The logical expression defining when a policy rule is triggered.
 */
export interface BlackDuckPolicyExpression {
  /** How multiple conditions are combined: `'AND'` or `'OR'` */
  operator?: string;
  /** The list of conditions */
  conditions?: BlackDuckPolicyCondition[];
}

/**
 * A Black Duck policy rule.
 *
 * Policy rules define conditions under which a BOM component is flagged
 * as in violation, allowing teams to enforce license, security, or
 * operational standards.
 */
export interface BlackDuckPolicyRule {
  /** Response metadata with the canonical URL */
  _meta: BlackDuckMeta;
  /** Rule display name */
  name: string;
  /** Rule description */
  description?: string;
  /** Whether this rule is currently active */
  enabled: boolean;
  /** Whether this rule's violations can be manually overridden */
  overridable: boolean;
  /** Severity of violations triggered by this rule */
  severity: BlackDuckPolicySeverity;
  /** Logical expression defining the rule's trigger conditions */
  expression?: BlackDuckPolicyExpression;
  /** ISO 8601 timestamp when the rule was created */
  createdAt?: string;
  /** Username who created the rule */
  createdBy?: string;
  /** ISO 8601 timestamp when the rule was last updated */
  updatedAt?: string;
  /** Username who last updated the rule */
  updatedBy?: string;
}
