import type { BlackDuckProject, ProjectsParams } from '../domain/Project';
import type { BlackDuckProjectVersion, ProjectVersionsParams } from '../domain/ProjectVersion';
import type { BlackDuckPagedResponse } from '../domain/Pagination';
import { ProjectVersionResource } from './ProjectVersionResource';

/** @internal */
export type RequestFn = <T>(
  path: string,
  params?: Record<string, string | number | boolean>,
) => Promise<T>;

/**
 * Represents a Black Duck project resource with chainable async methods.
 *
 * Implements `PromiseLike<BlackDuckProject>` so it can be awaited directly
 * to fetch the project, while also exposing sub-resource methods.
 *
 * @example
 * ```typescript
 * // Await directly to get project info
 * const project = await client.project('abc-123');
 *
 * // List project versions
 * const versions = await client.project('abc-123').versions();
 *
 * // Navigate to a specific version
 * const version = await client.project('abc-123').version('xyz-456');
 *
 * // Get risk profile for a version
 * const risk = await client.project('abc-123').version('xyz-456').riskProfile();
 *
 * // Get BOM components for a version
 * const bom = await client.project('abc-123').version('xyz-456').components();
 * ```
 */
export class ProjectResource implements PromiseLike<BlackDuckProject> {
  private readonly basePath: string;

  /** @internal */
  constructor(
    private readonly request: RequestFn,
    projectId: string,
  ) {
    this.basePath = `/api/projects/${projectId}`;
  }

  /**
   * Allows the resource to be awaited directly, resolving with the project.
   * Delegates to {@link ProjectResource.get}.
   */
  then<TResult1 = BlackDuckProject, TResult2 = never>(
    onfulfilled?: ((value: BlackDuckProject) => TResult1 | PromiseLike<TResult1>) | null,
    onrejected?: ((reason: unknown) => TResult2 | PromiseLike<TResult2>) | null,
  ): PromiseLike<TResult1 | TResult2> {
    return this.get().then(onfulfilled, onrejected);
  }

  /**
   * Fetches the project details.
   *
   * `GET /api/projects/{projectId}`
   *
   * @returns The project object
   */
  async get(): Promise<BlackDuckProject> {
    return this.request<BlackDuckProject>(this.basePath);
  }

  /**
   * Lists all versions of this project.
   *
   * `GET /api/projects/{projectId}/versions`
   *
   * @param params - Optional: `offset`, `limit`, `q`, `sort`
   * @returns A paged response of project versions
   *
   * @example
   * ```typescript
   * const page = await client.project('abc-123').versions({ limit: 10 });
   * console.log(page.totalCount, 'versions');
   * ```
   */
  async versions(params?: ProjectVersionsParams): Promise<BlackDuckPagedResponse<BlackDuckProjectVersion>> {
    return this.request<BlackDuckPagedResponse<BlackDuckProjectVersion>>(
      `${this.basePath}/versions`,
      params as Record<string, string | number | boolean>,
    );
  }

  /**
   * Returns a {@link ProjectVersionResource} for a given version ID.
   *
   * The returned resource can be awaited directly to fetch version details,
   * or chained to access nested resources.
   *
   * @param versionId - The UUID of the project version
   * @returns A chainable project version resource
   *
   * @example
   * ```typescript
   * const version = await client.project('abc-123').version('xyz-456');
   * const bom      = await client.project('abc-123').version('xyz-456').components();
   * const risk     = await client.project('abc-123').version('xyz-456').riskProfile();
   * ```
   */
  version(versionId: string): ProjectVersionResource {
    return new ProjectVersionResource(this.request, this.basePath, versionId);
  }
}
