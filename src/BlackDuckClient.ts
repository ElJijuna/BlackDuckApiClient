import { Security } from './security/Security';
import { BlackDuckApiError } from './errors/BlackDuckApiError';
import { ProjectResource, type RequestFn } from './resources/ProjectResource';
import { ComponentResource } from './resources/ComponentResource';
import { CodeLocationResource } from './resources/CodeLocationResource';
import type { BlackDuckProject, ProjectsParams } from './domain/Project';
import type { BlackDuckComponent, ComponentsParams } from './domain/Component';
import type { BlackDuckVulnerability, VulnerabilitiesParams } from './domain/Vulnerability';
import type { BlackDuckLicense, LicensesParams } from './domain/License';
import type { BlackDuckUser, UsersParams } from './domain/User';
import type { BlackDuckRole } from './domain/Role';
import type { BlackDuckNotification, NotificationsParams } from './domain/Notification';
import type { BlackDuckCodeLocation, CodeLocationsParams } from './domain/CodeLocation';
import type { BlackDuckPolicyRule, PolicyRulesParams } from './domain/PolicyRule';
import type { BlackDuckPagedResponse } from './domain/Pagination';

/**
 * Payload emitted on every HTTP request made by {@link BlackDuckClient}.
 */
export interface RequestEvent {
  /** Full URL that was requested */
  url: string;
  /** HTTP method used */
  method: 'GET';
  /** Timestamp when the request started */
  startedAt: Date;
  /** Timestamp when the request finished (success or error) */
  finishedAt: Date;
  /** Total duration in milliseconds */
  durationMs: number;
  /** HTTP status code returned by the server, if a response was received */
  statusCode?: number;
  /** Error thrown, if the request failed */
  error?: Error;
}

/** Map of supported client events to their callback signatures */
export interface BlackDuckClientEvents {
  request: (event: RequestEvent) => void;
}

/**
 * Constructor options for {@link BlackDuckClient}.
 */
export interface BlackDuckClientOptions {
  /** The base URL of the Black Duck instance (e.g., `https://blackduck.example.com`) */
  apiUrl: string;
  /**
   * The REST API path prefix prepended to every request.
   * @default `'api'`
   */
  apiPath?: string;
  /** A personal access token generated from the Black Duck UI */
  token: string;
}

/**
 * Main entry point for the Black Duck REST API client.
 *
 * Covers all major read-only GET endpoints for projects, project versions,
 * BOM components, vulnerabilities, licenses, users, roles, notifications,
 * code locations, and policy rules.
 *
 * @example
 * ```typescript
 * const client = new BlackDuckClient({
 *   apiUrl: 'https://blackduck.example.com',
 *   token: 'my-api-token',
 * });
 *
 * // List all projects
 * const page = await client.projects({ limit: 10 });
 *
 * // Get a single project (chainable)
 * const project = await client.project('abc-123');
 *
 * // Get BOM components for a project version
 * const bom = await client.project('abc-123').version('xyz-456').components();
 *
 * // Get vulnerable components only
 * const vulns = await client.project('abc-123').version('xyz-456').vulnerableComponents();
 *
 * // Get the risk profile
 * const risk = await client.project('abc-123').version('xyz-456').riskProfile();
 *
 * // Get the policy status
 * const policy = await client.project('abc-123').version('xyz-456').policyStatus();
 *
 * // Get the current user
 * const me = await client.currentUser();
 * ```
 */
export class BlackDuckClient {
  private readonly security: Security;
  private readonly apiPath: string;
  private readonly listeners: Map<
    keyof BlackDuckClientEvents,
    BlackDuckClientEvents[keyof BlackDuckClientEvents][]
  > = new Map();

  /**
   * @param options - Connection and authentication options
   * @throws {TypeError} If `apiUrl` is not a valid URL
   */
  constructor({ apiUrl, apiPath = 'api', token }: BlackDuckClientOptions) {
    this.security = new Security(apiUrl, token);
    this.apiPath = apiPath.replace(/^\/|\/$/g, '');
  }

  /**
   * Subscribes to a client event.
   *
   * @example
   * ```typescript
   * client.on('request', (event) => {
   *   console.log(`${event.method} ${event.url} — ${event.durationMs}ms`);
   *   if (event.error) console.error('Request failed:', event.error);
   * });
   * ```
   */
  on<K extends keyof BlackDuckClientEvents>(event: K, callback: BlackDuckClientEvents[K]): this {
    const callbacks = this.listeners.get(event) ?? [];
    callbacks.push(callback);
    this.listeners.set(event, callbacks);
    return this;
  }

  private emit<K extends keyof BlackDuckClientEvents>(
    event: K,
    payload: Parameters<BlackDuckClientEvents[K]>[0],
  ): void {
    const callbacks = this.listeners.get(event) ?? [];
    for (const cb of callbacks) {
      (cb as (p: typeof payload) => void)(payload);
    }
  }

  /**
   * Performs an authenticated GET request to the Black Duck REST API.
   * @internal
   */
  private async request<T>(
    path: string,
    params?: Record<string, string | number | boolean>,
  ): Promise<T> {
    const base = `${this.security.getApiUrl()}/${this.apiPath}${path}`;
    const url = buildUrl(base, params);
    const startedAt = new Date();
    let statusCode: number | undefined;
    try {
      const response = await fetch(url, { headers: this.security.getHeaders() });
      statusCode = response.status;
      if (!response.ok) {
        throw new BlackDuckApiError(response.status, response.statusText);
      }
      const data = await response.json() as T;
      this.emit('request', {
        url,
        method: 'GET',
        startedAt,
        finishedAt: new Date(),
        durationMs: Date.now() - startedAt.getTime(),
        statusCode,
      });
      return data;
    } catch (err) {
      const finishedAt = new Date();
      this.emit('request', {
        url,
        method: 'GET',
        startedAt,
        finishedAt,
        durationMs: finishedAt.getTime() - startedAt.getTime(),
        statusCode,
        error: err instanceof Error ? err : new Error(String(err)),
      });
      throw err;
    }
  }

  // ─── Projects ────────────────────────────────────────────────────────────────

  /**
   * Lists all projects accessible to the authenticated user.
   *
   * `GET /api/projects`
   *
   * @param params - Optional: `offset`, `limit`, `q`, `sort`
   * @returns A paged response of projects
   *
   * @example
   * ```typescript
   * const page = await client.projects({ q: 'name:my-app', limit: 25 });
   * console.log(page.totalCount, 'projects found');
   * ```
   */
  async projects(params?: ProjectsParams): Promise<BlackDuckPagedResponse<BlackDuckProject>> {
    return this.request<BlackDuckPagedResponse<BlackDuckProject>>(
      '/projects',
      params as Record<string, string | number | boolean>,
    );
  }

  /**
   * Returns a {@link ProjectResource} for a given project ID.
   *
   * The returned resource can be awaited directly to fetch project details,
   * or chained to access nested resources (versions, BOM, risk, policy).
   *
   * @param projectId - The UUID of the project
   * @returns A chainable project resource
   *
   * @example
   * ```typescript
   * const project  = await client.project('abc-123');
   * const versions = await client.project('abc-123').versions();
   * const bom      = await client.project('abc-123').version('xyz-456').components();
   * const risk     = await client.project('abc-123').version('xyz-456').riskProfile();
   * ```
   */
  project(projectId: string): ProjectResource {
    const requestFn: RequestFn = <T>(
      path: string,
      params?: Record<string, string | number | boolean>,
    ) => this.request<T>(path, params);
    return new ProjectResource(requestFn, projectId);
  }

  // ─── Components (Knowledge Base) ─────────────────────────────────────────────

  /**
   * Searches the Black Duck Knowledge Base for components.
   *
   * `GET /api/components`
   *
   * @param params - Optional: `offset`, `limit`, `q` (full-text search), `sort`
   * @returns A paged response of KB components
   *
   * @example
   * ```typescript
   * const results = await client.components({ q: 'log4j', limit: 10 });
   * ```
   */
  async components(params?: ComponentsParams): Promise<BlackDuckPagedResponse<BlackDuckComponent>> {
    return this.request<BlackDuckPagedResponse<BlackDuckComponent>>(
      '/components',
      params as Record<string, string | number | boolean>,
    );
  }

  /**
   * Returns a {@link ComponentResource} for a given KB component ID.
   *
   * The returned resource can be awaited directly to fetch component details,
   * or chained to access versions.
   *
   * @param componentId - The UUID of the KB component
   * @returns A chainable component resource
   *
   * @example
   * ```typescript
   * const comp     = await client.component('comp-uuid');
   * const versions = await client.component('comp-uuid').versions();
   * const version  = await client.component('comp-uuid').version('ver-uuid');
   * ```
   */
  component(componentId: string): ComponentResource {
    const requestFn: RequestFn = <T>(
      path: string,
      params?: Record<string, string | number | boolean>,
    ) => this.request<T>(path, params);
    return new ComponentResource(requestFn, componentId);
  }

  // ─── Vulnerabilities ─────────────────────────────────────────────────────────

  /**
   * Lists vulnerabilities from the Black Duck Knowledge Base.
   *
   * `GET /api/vulnerabilities`
   *
   * @param params - Optional: `offset`, `limit`, `q`, `sort`
   * @returns A paged response of vulnerabilities
   *
   * @example
   * ```typescript
   * const page = await client.vulnerabilities({ q: 'severity:CRITICAL', limit: 50 });
   * ```
   */
  async vulnerabilities(params?: VulnerabilitiesParams): Promise<BlackDuckPagedResponse<BlackDuckVulnerability>> {
    return this.request<BlackDuckPagedResponse<BlackDuckVulnerability>>(
      '/vulnerabilities',
      params as Record<string, string | number | boolean>,
    );
  }

  /**
   * Fetches a single vulnerability by ID.
   *
   * `GET /api/vulnerabilities/{vulnerabilityId}`
   *
   * @param vulnerabilityId - The vulnerability ID (e.g. `'CVE-2021-44228'` or a BDSA ID)
   * @returns The vulnerability object
   *
   * @example
   * ```typescript
   * const vuln = await client.vulnerability('CVE-2021-44228');
   * console.log(vuln.severity, vuln.baseScore);
   * ```
   */
  async vulnerability(vulnerabilityId: string): Promise<BlackDuckVulnerability> {
    return this.request<BlackDuckVulnerability>(`/vulnerabilities/${encodeURIComponent(vulnerabilityId)}`);
  }

  // ─── Licenses ────────────────────────────────────────────────────────────────

  /**
   * Lists licenses from the Black Duck Knowledge Base.
   *
   * `GET /api/licenses`
   *
   * @param params - Optional: `offset`, `limit`, `q`, `sort`
   * @returns A paged response of licenses
   *
   * @example
   * ```typescript
   * const page = await client.licenses({ q: 'name:Apache', limit: 20 });
   * ```
   */
  async licenses(params?: LicensesParams): Promise<BlackDuckPagedResponse<BlackDuckLicense>> {
    return this.request<BlackDuckPagedResponse<BlackDuckLicense>>(
      '/licenses',
      params as Record<string, string | number | boolean>,
    );
  }

  /**
   * Fetches a single license by ID.
   *
   * `GET /api/licenses/{licenseId}`
   *
   * @param licenseId - The UUID of the license
   * @returns The license object
   *
   * @example
   * ```typescript
   * const license = await client.license('lic-uuid');
   * console.log(license.name, license.spdxId);
   * ```
   */
  async license(licenseId: string): Promise<BlackDuckLicense> {
    return this.request<BlackDuckLicense>(`/licenses/${licenseId}`);
  }

  // ─── Users ───────────────────────────────────────────────────────────────────

  /**
   * Lists users in the Black Duck instance.
   *
   * `GET /api/users`
   *
   * @param params - Optional: `offset`, `limit`, `q`, `sort`
   * @returns A paged response of users
   */
  async users(params?: UsersParams): Promise<BlackDuckPagedResponse<BlackDuckUser>> {
    return this.request<BlackDuckPagedResponse<BlackDuckUser>>(
      '/users',
      params as Record<string, string | number | boolean>,
    );
  }

  /**
   * Fetches a single user by ID.
   *
   * `GET /api/users/{userId}`
   *
   * @param userId - The UUID of the user
   * @returns The user object
   */
  async user(userId: string): Promise<BlackDuckUser> {
    return this.request<BlackDuckUser>(`/users/${userId}`);
  }

  /**
   * Fetches the currently authenticated user.
   *
   * `GET /api/current-user`
   *
   * @returns The authenticated user object
   *
   * @example
   * ```typescript
   * const me = await client.currentUser();
   * console.log(me.userName);
   * ```
   */
  async currentUser(): Promise<BlackDuckUser> {
    return this.request<BlackDuckUser>('/current-user');
  }

  // ─── Roles ───────────────────────────────────────────────────────────────────

  /**
   * Lists all roles defined in the Black Duck instance.
   *
   * `GET /api/roles`
   *
   * @returns A paged response of roles
   */
  async roles(): Promise<BlackDuckPagedResponse<BlackDuckRole>> {
    return this.request<BlackDuckPagedResponse<BlackDuckRole>>('/roles');
  }

  // ─── Notifications ───────────────────────────────────────────────────────────

  /**
   * Lists notifications for the authenticated user.
   *
   * `GET /api/notifications`
   *
   * @param params - Optional: `offset`, `limit`, `filter`, `startDate`, `endDate`
   * @returns A paged response of notifications
   *
   * @example
   * ```typescript
   * const notes = await client.notifications({
   *   filter: 'notificationType:VULNERABILITY',
   *   startDate: '2024-01-01T00:00:00.000Z',
   * });
   * ```
   */
  async notifications(params?: NotificationsParams): Promise<BlackDuckPagedResponse<BlackDuckNotification>> {
    return this.request<BlackDuckPagedResponse<BlackDuckNotification>>(
      '/notifications',
      params as Record<string, string | number | boolean>,
    );
  }

  // ─── Code Locations ──────────────────────────────────────────────────────────

  /**
   * Lists all code locations (scan targets) in the Black Duck instance.
   *
   * `GET /api/codelocations`
   *
   * @param params - Optional: `offset`, `limit`, `q`, `sort`
   * @returns A paged response of code locations
   *
   * @example
   * ```typescript
   * const page = await client.codeLocations({ q: 'name:my-repo', limit: 20 });
   * ```
   */
  async codeLocations(params?: CodeLocationsParams): Promise<BlackDuckPagedResponse<BlackDuckCodeLocation>> {
    return this.request<BlackDuckPagedResponse<BlackDuckCodeLocation>>(
      '/codelocations',
      params as Record<string, string | number | boolean>,
    );
  }

  /**
   * Returns a {@link CodeLocationResource} for a given code location ID.
   *
   * The returned resource can be awaited directly to fetch details,
   * or chained to access scan summaries.
   *
   * @param codeLocationId - The UUID of the code location
   * @returns A chainable code location resource
   *
   * @example
   * ```typescript
   * const location = await client.codeLocation('loc-uuid');
   * const scans    = await client.codeLocation('loc-uuid').scanSummaries();
   * ```
   */
  codeLocation(codeLocationId: string): CodeLocationResource {
    const requestFn: RequestFn = <T>(
      path: string,
      params?: Record<string, string | number | boolean>,
    ) => this.request<T>(path, params);
    return new CodeLocationResource(requestFn, codeLocationId);
  }

  // ─── Policy Rules ─────────────────────────────────────────────────────────────

  /**
   * Lists all policy rules defined in the Black Duck instance.
   *
   * `GET /api/policy-rules`
   *
   * @param params - Optional: `offset`, `limit`, `q`, `sort`
   * @returns A paged response of policy rules
   *
   * @example
   * ```typescript
   * const rules = await client.policyRules({ limit: 50 });
   * const blockers = rules.items.filter(r => r.severity === 'BLOCKER');
   * ```
   */
  async policyRules(params?: PolicyRulesParams): Promise<BlackDuckPagedResponse<BlackDuckPolicyRule>> {
    return this.request<BlackDuckPagedResponse<BlackDuckPolicyRule>>(
      '/policy-rules',
      params as Record<string, string | number | boolean>,
    );
  }

  /**
   * Fetches a single policy rule by ID.
   *
   * `GET /api/policy-rules/{ruleId}`
   *
   * @param ruleId - The UUID of the policy rule
   * @returns The policy rule object
   */
  async policyRule(ruleId: string): Promise<BlackDuckPolicyRule> {
    return this.request<BlackDuckPolicyRule>(`/policy-rules/${ruleId}`);
  }
}

/**
 * Appends query parameters to a URL string, skipping `undefined` values.
 * @internal
 */
function buildUrl(base: string, params?: Record<string, string | number | boolean>): string {
  if (!params) return base;
  const entries = Object.entries(params).filter(([, v]) => v !== undefined);
  if (entries.length === 0) return base;
  const search = new URLSearchParams(entries.map(([k, v]) => [k, String(v)]));
  return `${base}?${search.toString()}`;
}
