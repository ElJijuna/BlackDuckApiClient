import type { BlackDuckMeta, BlackDuckPaginationParams } from './Pagination';

/**
 * Query parameters for listing projects.
 */
export interface ProjectsParams extends BlackDuckPaginationParams {
  /**
   * Filter projects by name (substring match).
   * Example: `q=name:my-project`
   */
  q?: string;
  /** Sort field and direction (e.g. `'name'`) */
  sort?: string;
}

/**
 * A Black Duck project.
 *
 * Projects group related scans (code locations) and their versioned results.
 */
export interface BlackDuckProject {
  /** Response metadata with the canonical URL */
  _meta: BlackDuckMeta;
  /** Project display name */
  name: string;
  /** Optional project description */
  description?: string;
  /** Risk tier from 1 (highest) to 5 (lowest) */
  projectTier?: number;
  /** Whether project-level risk adjustments are enabled */
  projectLevelAdjustments?: boolean;
  /** Categories to clone when creating a version from another */
  cloneCategories?: string[];
  /** Whether custom signature matching is enabled */
  customSignatureEnabled?: boolean;
  /** Custom signature matching depth */
  customSignatureDepth?: string;
  /** Username of the project owner */
  projectOwner?: string;
  /** Project group this project belongs to */
  projectGroup?: string;
  /** Whether snippet adjustments have been applied */
  snippetAdjustmentApplied?: boolean;
  /** Whether license conflict checking is enabled */
  licenseConflictsEnabled?: boolean;
  /** ISO 8601 timestamp when the project was created */
  createdAt?: string;
  /** Username who created the project */
  createdBy?: string;
  /** ISO 8601 timestamp when the project was last updated */
  updatedAt?: string;
  /** Username who last updated the project */
  updatedBy?: string;
}
