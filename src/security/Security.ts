/**
 * Handles Bearer Token authentication for Black Duck REST API requests.
 *
 * Black Duck supports two authentication modes:
 * - **API Token** — use a personal access token directly via `Authorization: token <api-token>`
 * - **Bearer Token** — obtain a short-lived bearer token by authenticating with username/password
 *
 * This class uses the API Token approach, which is the recommended method for integrations.
 *
 * @example
 * ```typescript
 * const security = new Security('https://blackduck.example.com', 'my-api-token');
 *
 * const headers = security.getHeaders();
 * // { Authorization: 'token my-api-token', 'Content-Type': 'application/json', Accept: 'application/json' }
 * ```
 */
export class Security {
  private readonly apiUrl: string;
  private readonly authorizationHeader: string;

  /**
   * Creates a new Security instance with API Token authentication.
   *
   * @param apiUrl - The base URL of the Black Duck instance (e.g., `https://blackduck.example.com`).
   *   Must be a valid URL; throws if it cannot be parsed.
   * @param token - The personal access token generated from the Black Duck UI
   *
   * @throws {TypeError} If `apiUrl` is not a valid URL
   */
  constructor(apiUrl: string, token: string) {
    if (!URL.canParse(apiUrl)) {
      throw new TypeError(`Invalid apiUrl: "${apiUrl}" is not a valid URL`);
    }
    this.apiUrl = apiUrl.replace(/\/$/, '');
    this.authorizationHeader = `token ${token}`;
  }

  /**
   * Returns the base URL of the Black Duck instance, without a trailing slash.
   *
   * @returns The API base URL
   */
  getApiUrl(): string {
    return this.apiUrl;
  }

  /**
   * Returns the value of the `Authorization` header for API Token authentication.
   *
   * @returns The Authorization header value in the format `token <api-token>`
   */
  getAuthorizationHeader(): string {
    return this.authorizationHeader;
  }

  /**
   * Returns the full set of HTTP headers required for authenticated API requests.
   *
   * @returns An object containing `Authorization`, `Content-Type`, and `Accept` headers
   */
  getHeaders(): Record<string, string> {
    return {
      Authorization: this.authorizationHeader,
      'Content-Type': 'application/json',
      Accept: 'application/json',
    };
  }
}
