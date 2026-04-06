import type { BlackDuckCodeLocation, BlackDuckScanSummary, ScanSummariesParams } from '../domain/CodeLocation';
import type { BlackDuckPagedResponse } from '../domain/Pagination';
import type { RequestFn } from './ProjectResource';

/**
 * Represents a Black Duck code location (scan) resource with chainable async methods.
 *
 * Implements `PromiseLike<BlackDuckCodeLocation>` so it can be awaited directly
 * to fetch the code location, while also exposing sub-resource methods.
 *
 * @example
 * ```typescript
 * // Await directly to get code location details
 * const location = await client.codeLocation('loc-uuid');
 *
 * // Get scan summaries for this code location
 * const scans = await client.codeLocation('loc-uuid').scanSummaries();
 * ```
 */
export class CodeLocationResource implements PromiseLike<BlackDuckCodeLocation> {
  private readonly basePath: string;

  /** @internal */
  constructor(
    private readonly request: RequestFn,
    codeLocationId: string,
  ) {
    this.basePath = `/api/codelocations/${codeLocationId}`;
  }

  /**
   * Allows the resource to be awaited directly, resolving with the code location.
   * Delegates to {@link CodeLocationResource.get}.
   */
  then<TResult1 = BlackDuckCodeLocation, TResult2 = never>(
    onfulfilled?: ((value: BlackDuckCodeLocation) => TResult1 | PromiseLike<TResult1>) | null,
    onrejected?: ((reason: unknown) => TResult2 | PromiseLike<TResult2>) | null,
  ): PromiseLike<TResult1 | TResult2> {
    return this.get().then(onfulfilled, onrejected);
  }

  /**
   * Fetches the code location details.
   *
   * `GET /api/codelocations/{codeLocationId}`
   *
   * @returns The code location object
   */
  async get(): Promise<BlackDuckCodeLocation> {
    return this.request<BlackDuckCodeLocation>(this.basePath);
  }

  /**
   * Fetches scan summaries for this code location.
   *
   * `GET /api/codelocations/{codeLocationId}/scan-summaries`
   *
   * @param params - Optional: `offset`, `limit`, `sort`
   * @returns A paged response of scan summaries
   *
   * @example
   * ```typescript
   * const scans = await client.codeLocation('loc-uuid').scanSummaries();
   * const latest = scans.items[0];
   * if (latest.status === 'COMPLETE') {
   *   console.log('Scan complete');
   * }
   * ```
   */
  async scanSummaries(params?: ScanSummariesParams): Promise<BlackDuckPagedResponse<BlackDuckScanSummary>> {
    return this.request<BlackDuckPagedResponse<BlackDuckScanSummary>>(
      `${this.basePath}/scan-summaries`,
      params as Record<string, string | number | boolean>,
    );
  }
}
