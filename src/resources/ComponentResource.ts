import type { BlackDuckComponent, BlackDuckComponentVersion, ComponentVersionsParams } from '../domain/Component';
import type { BlackDuckPagedResponse } from '../domain/Pagination';
import type { RequestFn } from './ProjectResource';

/**
 * Represents a Black Duck Knowledge Base component resource with chainable async methods.
 *
 * Implements `PromiseLike<BlackDuckComponent>` so it can be awaited directly
 * to fetch the component, while also exposing sub-resource methods.
 *
 * @example
 * ```typescript
 * // Await directly to get component details
 * const component = await client.component('comp-uuid');
 *
 * // List all versions of this component
 * const versions = await client.component('comp-uuid').versions();
 *
 * // Get a specific version
 * const version = await client.component('comp-uuid').version('ver-uuid');
 * ```
 */
export class ComponentResource implements PromiseLike<BlackDuckComponent> {
  private readonly basePath: string;

  /** @internal */
  constructor(
    private readonly request: RequestFn,
    componentId: string,
  ) {
    this.basePath = `/api/components/${componentId}`;
  }

  /**
   * Allows the resource to be awaited directly, resolving with the component.
   * Delegates to {@link ComponentResource.get}.
   */
  then<TResult1 = BlackDuckComponent, TResult2 = never>(
    onfulfilled?: ((value: BlackDuckComponent) => TResult1 | PromiseLike<TResult1>) | null,
    onrejected?: ((reason: unknown) => TResult2 | PromiseLike<TResult2>) | null,
  ): PromiseLike<TResult1 | TResult2> {
    return this.get().then(onfulfilled, onrejected);
  }

  /**
   * Fetches the component details from the Knowledge Base.
   *
   * `GET /api/components/{componentId}`
   *
   * @returns The component object
   */
  async get(): Promise<BlackDuckComponent> {
    return this.request<BlackDuckComponent>(this.basePath);
  }

  /**
   * Lists all versions of this Knowledge Base component.
   *
   * `GET /api/components/{componentId}/versions`
   *
   * @param params - Optional: `offset`, `limit`, `q`, `sort`
   * @returns A paged response of component versions
   *
   * @example
   * ```typescript
   * const versions = await client.component('comp-uuid').versions({ q: 'versionName:2.17' });
   * ```
   */
  async versions(params?: ComponentVersionsParams): Promise<BlackDuckPagedResponse<BlackDuckComponentVersion>> {
    return this.request<BlackDuckPagedResponse<BlackDuckComponentVersion>>(
      `${this.basePath}/versions`,
      params as Record<string, string | number | boolean>,
    );
  }

  /**
   * Fetches a specific version of this Knowledge Base component.
   *
   * `GET /api/components/{componentId}/versions/{versionId}`
   *
   * @param versionId - The UUID of the component version
   * @returns The component version object
   *
   * @example
   * ```typescript
   * const version = await client.component('comp-uuid').version('ver-uuid');
   * console.log(version.versionName, version.vulnerabilityRisk);
   * ```
   */
  async version(versionId: string): Promise<BlackDuckComponentVersion> {
    return this.request<BlackDuckComponentVersion>(`${this.basePath}/versions/${versionId}`);
  }
}
