/**
 * Thrown when the Black Duck API returns a non-2xx response.
 *
 * @example
 * ```typescript
 * import { BlackDuckApiError } from 'blackduck-api-client';
 *
 * try {
 *   await client.project('nonexistent-id');
 * } catch (err) {
 *   if (err instanceof BlackDuckApiError) {
 *     console.log(err.status);     // 404
 *     console.log(err.statusText); // 'Not Found'
 *     console.log(err.message);    // 'Black Duck API error: 404 Not Found'
 *   }
 * }
 * ```
 */
export class BlackDuckApiError extends Error {
  /** HTTP status code (e.g. `404`, `401`, `403`) */
  readonly status: number;
  /** HTTP status text (e.g. `'Not Found'`, `'Unauthorized'`) */
  readonly statusText: string;

  constructor(status: number, statusText: string) {
    super(`Black Duck API error: ${status} ${statusText}`);
    this.name = 'BlackDuckApiError';
    this.status = status;
    this.statusText = statusText;
  }
}
