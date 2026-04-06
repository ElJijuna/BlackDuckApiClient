import type { BlackDuckProjectVersion, BlackDuckRiskProfile, BlackDuckPolicyStatus } from '../domain/ProjectVersion';
import type { BlackDuckBomComponent, BlackDuckVulnerableBomComponent, BomComponentsParams } from '../domain/BomComponent';
import type { BlackDuckPagedResponse } from '../domain/Pagination';
import type { RequestFn } from './ProjectResource';

/**
 * Represents a Black Duck project version resource with chainable async methods.
 *
 * Implements `PromiseLike<BlackDuckProjectVersion>` so it can be awaited directly
 * to fetch the version, while also exposing sub-resource methods.
 *
 * @example
 * ```typescript
 * // Await directly to get version details
 * const version = await client.project('abc-123').version('xyz-456');
 *
 * // Get the Bill of Materials
 * const bom = await client.project('abc-123').version('xyz-456').components();
 *
 * // Get vulnerable components only
 * const vulns = await client.project('abc-123').version('xyz-456').vulnerableComponents();
 *
 * // Get the aggregated risk profile
 * const risk = await client.project('abc-123').version('xyz-456').riskProfile();
 *
 * // Get the overall policy status
 * const policy = await client.project('abc-123').version('xyz-456').policyStatus();
 * ```
 */
export class ProjectVersionResource implements PromiseLike<BlackDuckProjectVersion> {
  private readonly basePath: string;

  /** @internal */
  constructor(
    private readonly request: RequestFn,
    projectBasePath: string,
    versionId: string,
  ) {
    this.basePath = `${projectBasePath}/versions/${versionId}`;
  }

  /**
   * Allows the resource to be awaited directly, resolving with the version.
   * Delegates to {@link ProjectVersionResource.get}.
   */
  then<TResult1 = BlackDuckProjectVersion, TResult2 = never>(
    onfulfilled?: ((value: BlackDuckProjectVersion) => TResult1 | PromiseLike<TResult1>) | null,
    onrejected?: ((reason: unknown) => TResult2 | PromiseLike<TResult2>) | null,
  ): PromiseLike<TResult1 | TResult2> {
    return this.get().then(onfulfilled, onrejected);
  }

  /**
   * Fetches the project version details.
   *
   * `GET /api/projects/{projectId}/versions/{versionId}`
   *
   * @returns The project version object
   */
  async get(): Promise<BlackDuckProjectVersion> {
    return this.request<BlackDuckProjectVersion>(this.basePath);
  }

  /**
   * Fetches the Bill of Materials (BOM) components for this version.
   *
   * `GET /api/projects/{projectId}/versions/{versionId}/components`
   *
   * @param params - Optional: `offset`, `limit`, `q`, `sort`, `filter`
   * @returns A paged response of BOM components
   *
   * @example
   * ```typescript
   * const bom = await client.project('abc-123').version('xyz-456').components({ limit: 100 });
   * for (const comp of bom.items) {
   *   console.log(comp.componentName, comp.policyStatus);
   * }
   * ```
   */
  async components(params?: BomComponentsParams): Promise<BlackDuckPagedResponse<BlackDuckBomComponent>> {
    return this.request<BlackDuckPagedResponse<BlackDuckBomComponent>>(
      `${this.basePath}/components`,
      params as Record<string, string | number | boolean>,
    );
  }

  /**
   * Fetches only the BOM components with known vulnerabilities for this version.
   *
   * `GET /api/projects/{projectId}/versions/{versionId}/vulnerable-bom-components`
   *
   * @param params - Optional: `offset`, `limit`, `q`, `sort`, `filter`
   * @returns A paged response of vulnerable BOM components
   *
   * @example
   * ```typescript
   * const vulns = await client.project('abc-123').version('xyz-456').vulnerableComponents();
   * const critical = vulns.items.filter(v =>
   *   v.vulnerabilityWithRemediation.severity === 'CRITICAL'
   * );
   * ```
   */
  async vulnerableComponents(params?: BomComponentsParams): Promise<BlackDuckPagedResponse<BlackDuckVulnerableBomComponent>> {
    return this.request<BlackDuckPagedResponse<BlackDuckVulnerableBomComponent>>(
      `${this.basePath}/vulnerable-bom-components`,
      params as Record<string, string | number | boolean>,
    );
  }

  /**
   * Fetches the aggregated risk profile for this version.
   *
   * `GET /api/projects/{projectId}/versions/{versionId}/risk-profile`
   *
   * @returns The risk profile with counts per category and severity
   *
   * @example
   * ```typescript
   * const risk = await client.project('abc-123').version('xyz-456').riskProfile();
   * const highVulns = risk.categories.VULNERABILITY?.HIGH ?? 0;
   * ```
   */
  async riskProfile(): Promise<BlackDuckRiskProfile> {
    return this.request<BlackDuckRiskProfile>(`${this.basePath}/risk-profile`);
  }

  /**
   * Fetches the overall policy status for this version.
   *
   * `GET /api/projects/{projectId}/versions/{versionId}/policy-status`
   *
   * @returns The policy status indicating whether any policies are violated
   *
   * @example
   * ```typescript
   * const policy = await client.project('abc-123').version('xyz-456').policyStatus();
   * if (policy.overallStatus === 'IN_VIOLATION') {
   *   console.warn('Policy violations found!');
   * }
   * ```
   */
  async policyStatus(): Promise<BlackDuckPolicyStatus> {
    return this.request<BlackDuckPolicyStatus>(`${this.basePath}/policy-status`);
  }
}
