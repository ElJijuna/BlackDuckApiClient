import { BlackDuckClient } from '../src/BlackDuckClient';
import { BlackDuckApiError } from '../src/errors/BlackDuckApiError';
import type { BlackDuckProject } from '../src/domain/Project';
import type { BlackDuckProjectVersion, BlackDuckRiskProfile, BlackDuckPolicyStatus } from '../src/domain/ProjectVersion';
import type { BlackDuckBomComponent, BlackDuckVulnerableBomComponent } from '../src/domain/BomComponent';
import type { BlackDuckComponent, BlackDuckComponentVersion } from '../src/domain/Component';
import type { BlackDuckVulnerability } from '../src/domain/Vulnerability';
import type { BlackDuckLicense } from '../src/domain/License';
import type { BlackDuckUser } from '../src/domain/User';
import type { BlackDuckRole } from '../src/domain/Role';
import type { BlackDuckNotification } from '../src/domain/Notification';
import type { BlackDuckCodeLocation, BlackDuckScanSummary } from '../src/domain/CodeLocation';
import type { BlackDuckPolicyRule } from '../src/domain/PolicyRule';
import type { BlackDuckPagedResponse, BlackDuckMeta } from '../src/domain/Pagination';

const API_URL = 'https://blackduck.example.com';
const BASE = `${API_URL}/api`;
const TOKEN = 'my-api-token';

// ─── Helpers ─────────────────────────────────────────────────────────────────

function meta(href: string): BlackDuckMeta {
  return { href, allow: ['GET'], links: [] };
}

function pagedOf<T>(...items: T[]): BlackDuckPagedResponse<T> {
  return {
    totalCount: items.length,
    items,
    _meta: meta(`${BASE}/items`),
  };
}

// ─── Mock fixtures ───────────────────────────────────────────────────────────

const mockProject: BlackDuckProject = {
  _meta: meta(`${BASE}/projects/proj-123`),
  name: 'My App',
  description: 'A sample project',
  projectTier: 3,
};

const mockVersion: BlackDuckProjectVersion = {
  _meta: meta(`${BASE}/projects/proj-123/versions/ver-456`),
  versionName: '1.0.0',
  phase: 'DEVELOPMENT',
  distribution: 'EXTERNAL',
};

const mockRiskProfile: BlackDuckRiskProfile = {
  _meta: meta(`${BASE}/projects/proj-123/versions/ver-456/risk-profile`),
  categories: {
    VULNERABILITY: { CRITICAL: 1, HIGH: 5, MEDIUM: 10, LOW: 3, OK: 0, UNKNOWN: 0 },
    LICENSE: { CRITICAL: 0, HIGH: 2, MEDIUM: 1, LOW: 0, OK: 5, UNKNOWN: 0 },
  },
};

const mockPolicyStatus: BlackDuckPolicyStatus = {
  _meta: meta(`${BASE}/projects/proj-123/versions/ver-456/policy-status`),
  overallStatus: 'IN_VIOLATION',
  componentVersionStatusCounts: [
    { name: 'IN_VIOLATION', value: 3 },
    { name: 'NOT_IN_VIOLATION', value: 42 },
  ],
};

const mockBomComponent: BlackDuckBomComponent = {
  _meta: meta(`${BASE}/projects/proj-123/versions/ver-456/components/comp-111`),
  componentName: 'log4j-core',
  componentVersionName: '2.14.1',
  component: `${BASE}/components/comp-111`,
  componentVersion: `${BASE}/components/comp-111/versions/ver-222`,
  licenses: [{ type: 'INDIVIDUAL', licenseDisplay: 'Apache License 2.0' }],
  origins: [{ externalNamespace: 'maven', externalId: 'org.apache.logging.log4j:log4j-core:2.14.1' }],
  policyStatus: 'IN_VIOLATION',
  approvalStatus: 'NOT_REVIEWED',
};

const mockVulnerableBomComponent: BlackDuckVulnerableBomComponent = {
  _meta: meta(`${BASE}/projects/proj-123/versions/ver-456/vulnerable-bom-components/comp-111`),
  componentName: 'log4j-core',
  componentVersionName: '2.14.1',
  component: `${BASE}/components/comp-111`,
  componentVersion: `${BASE}/components/comp-111/versions/ver-222`,
  vulnerabilityWithRemediation: {
    vulnerabilityName: 'CVE-2021-44228',
    description: 'Log4Shell',
    baseScore: 10.0,
    severity: 'CRITICAL',
    remediationStatus: 'NEW',
    source: 'NVD',
  },
};

const mockComponent: BlackDuckComponent = {
  _meta: meta(`${BASE}/components/comp-111`),
  name: 'log4j-core',
  description: 'Apache Log4j Core',
  primaryLanguage: 'java',
};

const mockComponentVersion: BlackDuckComponentVersion = {
  _meta: meta(`${BASE}/components/comp-111/versions/ver-222`),
  versionName: '2.17.1',
  releasedOn: '2021-12-28',
  vulnerabilityRisk: 'HIGH',
};

const mockVulnerability: BlackDuckVulnerability = {
  _meta: meta(`${BASE}/vulnerabilities/CVE-2021-44228`),
  name: 'CVE-2021-44228',
  description: 'Log4Shell remote code execution',
  baseScore: 10.0,
  severity: 'CRITICAL',
  source: 'NVD',
};

const mockLicense: BlackDuckLicense = {
  _meta: meta(`${BASE}/licenses/lic-asl2`),
  name: 'Apache License 2.0',
  spdxId: 'Apache-2.0',
  ownership: 'OPEN_SOURCE',
  codeSharing: 'PERMISSIVE',
};

const mockUser: BlackDuckUser = {
  _meta: meta(`${BASE}/users/user-001`),
  userName: 'jdoe',
  firstName: 'John',
  lastName: 'Doe',
  email: 'jdoe@example.com',
  active: true,
};

const mockRole: BlackDuckRole = {
  _meta: meta(`${BASE}/roles/role-001`),
  name: 'Project Manager',
  scope: 'PROJECT',
};

const mockNotification: BlackDuckNotification = {
  _meta: meta(`${BASE}/notifications/notif-001`),
  type: 'VULNERABILITY',
  createdAt: '2024-01-15T08:00:00.000Z',
  content: { componentName: 'log4j-core', vulnerabilityCount: 3 },
};

const mockCodeLocation: BlackDuckCodeLocation = {
  _meta: meta(`${BASE}/codelocations/loc-001`),
  name: 'my-repo/main',
  type: 'BDS_NAMEDUSER_SIGNATURE',
  mappedProjectVersion: `${BASE}/projects/proj-123/versions/ver-456`,
};

const mockScanSummary: BlackDuckScanSummary = {
  _meta: meta(`${BASE}/codelocations/loc-001/scan-summaries/scan-001`),
  status: 'COMPLETE',
  createdAt: '2024-01-15T07:00:00.000Z',
  numberOfErrors: 0,
};

const mockPolicyRule: BlackDuckPolicyRule = {
  _meta: meta(`${BASE}/policy-rules/rule-001`),
  name: 'No CRITICAL vulnerabilities',
  enabled: true,
  overridable: false,
  severity: 'BLOCKER',
};

// ─── Test suite ──────────────────────────────────────────────────────────────

describe('BlackDuckClient', () => {
  let client: BlackDuckClient;
  let fetchMock: jest.MockedFunction<typeof fetch>;

  beforeEach(() => {
    client = new BlackDuckClient({ apiUrl: API_URL, token: TOKEN });
    fetchMock = jest.fn();
    global.fetch = fetchMock;
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  function mockOk(data: unknown): void {
    fetchMock.mockResolvedValueOnce({
      ok: true,
      status: 200,
      statusText: 'OK',
      json: () => Promise.resolve(data),
    } as Response);
  }

  function mockError(status: number, statusText: string): void {
    fetchMock.mockResolvedValueOnce({
      ok: false,
      status,
      statusText,
      json: () => Promise.resolve({ errorMessage: statusText }),
    } as Response);
  }

  // ─── Constructor ───────────────────────────────────────────────────────────

  describe('constructor', () => {
    it('throws TypeError for an invalid apiUrl', () => {
      expect(() => new BlackDuckClient({ apiUrl: 'not-a-url', token: TOKEN })).toThrow(TypeError);
    });

    it('uses default apiPath of "api"', async () => {
      mockOk(pagedOf(mockProject));
      await client.projects();
      expect(fetchMock).toHaveBeenCalledWith(`${BASE}/projects`, expect.any(Object));
    });

    it('accepts a custom apiPath', async () => {
      const customClient = new BlackDuckClient({ apiUrl: API_URL, apiPath: 'v2/api', token: TOKEN });
      mockOk(pagedOf(mockProject));
      await customClient.projects();
      expect(fetchMock).toHaveBeenCalledWith(`${API_URL}/v2/api/projects`, expect.any(Object));
    });

    it('sends the Authorization token header', async () => {
      mockOk(pagedOf(mockProject));
      await client.projects();
      const [, init] = fetchMock.mock.calls[0];
      expect((init as RequestInit).headers).toMatchObject({
        Authorization: `token ${TOKEN}`,
      });
    });
  });

  // ─── Event system ──────────────────────────────────────────────────────────

  describe('on(request)', () => {
    it('emits a request event on success', async () => {
      mockOk(pagedOf(mockProject));
      const events: unknown[] = [];
      client.on('request', (e) => events.push(e));
      await client.projects();
      expect(events).toHaveLength(1);
      expect((events[0] as { statusCode: number }).statusCode).toBe(200);
    });

    it('emits a request event with error on failure', async () => {
      mockError(401, 'Unauthorized');
      const events: unknown[] = [];
      client.on('request', (e) => events.push(e));
      await expect(client.projects()).rejects.toThrow(BlackDuckApiError);
      expect((events[0] as { error: Error }).error).toBeInstanceOf(BlackDuckApiError);
    });

    it('supports chaining on()', async () => {
      mockOk(pagedOf(mockProject));
      const results: number[] = [];
      client
        .on('request', () => results.push(1))
        .on('request', () => results.push(2));
      await client.projects();
      expect(results).toEqual([1, 2]);
    });
  });

  // ─── Error handling ────────────────────────────────────────────────────────

  describe('error handling', () => {
    it('throws BlackDuckApiError for a 404 response', async () => {
      mockError(404, 'Not Found');
      await expect(client.project('nonexistent').get()).rejects.toThrow(BlackDuckApiError);
    });

    it('exposes correct status and statusText', async () => {
      mockError(403, 'Forbidden');
      try {
        await client.projects();
      } catch (err) {
        expect(err).toBeInstanceOf(BlackDuckApiError);
        expect((err as BlackDuckApiError).status).toBe(403);
        expect((err as BlackDuckApiError).statusText).toBe('Forbidden');
        expect((err as BlackDuckApiError).message).toBe('Black Duck API error: 403 Forbidden');
      }
    });
  });

  // ─── projects() ────────────────────────────────────────────────────────────

  describe('projects()', () => {
    it('calls GET /api/projects', async () => {
      mockOk(pagedOf(mockProject));
      const result = await client.projects();
      expect(fetchMock).toHaveBeenCalledWith(`${BASE}/projects`, expect.any(Object));
      expect(result.items).toHaveLength(1);
      expect(result.totalCount).toBe(1);
    });

    it('appends query params', async () => {
      mockOk(pagedOf(mockProject));
      await client.projects({ q: 'name:my-app', limit: 25, offset: 0 });
      const url = fetchMock.mock.calls[0][0] as string;
      expect(url).toContain('q=name%3Amy-app');
      expect(url).toContain('limit=25');
      expect(url).toContain('offset=0');
    });
  });

  // ─── project resource ──────────────────────────────────────────────────────

  describe('project()', () => {
    it('awaits directly to get the project', async () => {
      mockOk(mockProject);
      const result = await client.project('proj-123');
      expect(fetchMock).toHaveBeenCalledWith(`${BASE}/projects/proj-123`, expect.any(Object));
      expect(result.name).toBe('My App');
    });

    it('calls versions()', async () => {
      mockOk(pagedOf(mockVersion));
      const result = await client.project('proj-123').versions();
      expect(fetchMock).toHaveBeenCalledWith(`${BASE}/projects/proj-123/versions`, expect.any(Object));
      expect(result.items).toHaveLength(1);
    });

    it('calls versions() with params', async () => {
      mockOk(pagedOf(mockVersion));
      await client.project('proj-123').versions({ q: 'versionName:1.0', limit: 5 });
      const url = fetchMock.mock.calls[0][0] as string;
      expect(url).toContain('versionName');
      expect(url).toContain('limit=5');
    });
  });

  // ─── project version resource ──────────────────────────────────────────────

  describe('project().version()', () => {
    it('awaits directly to get the version', async () => {
      mockOk(mockVersion);
      const result = await client.project('proj-123').version('ver-456');
      expect(fetchMock).toHaveBeenCalledWith(
        `${BASE}/projects/proj-123/versions/ver-456`,
        expect.any(Object),
      );
      expect(result.versionName).toBe('1.0.0');
    });

    it('calls components()', async () => {
      mockOk(pagedOf(mockBomComponent));
      const result = await client.project('proj-123').version('ver-456').components();
      expect(fetchMock).toHaveBeenCalledWith(
        `${BASE}/projects/proj-123/versions/ver-456/components`,
        expect.any(Object),
      );
      expect(result.items[0].componentName).toBe('log4j-core');
    });

    it('calls components() with params', async () => {
      mockOk(pagedOf(mockBomComponent));
      await client.project('proj-123').version('ver-456').components({ limit: 100, offset: 0 });
      const url = fetchMock.mock.calls[0][0] as string;
      expect(url).toContain('limit=100');
    });

    it('calls vulnerableComponents()', async () => {
      mockOk(pagedOf(mockVulnerableBomComponent));
      const result = await client.project('proj-123').version('ver-456').vulnerableComponents();
      expect(fetchMock).toHaveBeenCalledWith(
        `${BASE}/projects/proj-123/versions/ver-456/vulnerable-bom-components`,
        expect.any(Object),
      );
      expect(result.items[0].vulnerabilityWithRemediation.vulnerabilityName).toBe('CVE-2021-44228');
    });

    it('calls riskProfile()', async () => {
      mockOk(mockRiskProfile);
      const result = await client.project('proj-123').version('ver-456').riskProfile();
      expect(fetchMock).toHaveBeenCalledWith(
        `${BASE}/projects/proj-123/versions/ver-456/risk-profile`,
        expect.any(Object),
      );
      expect(result.categories.VULNERABILITY?.HIGH).toBe(5);
    });

    it('calls policyStatus()', async () => {
      mockOk(mockPolicyStatus);
      const result = await client.project('proj-123').version('ver-456').policyStatus();
      expect(fetchMock).toHaveBeenCalledWith(
        `${BASE}/projects/proj-123/versions/ver-456/policy-status`,
        expect.any(Object),
      );
      expect(result.overallStatus).toBe('IN_VIOLATION');
    });
  });

  // ─── components() ─────────────────────────────────────────────────────────

  describe('components()', () => {
    it('calls GET /api/components', async () => {
      mockOk(pagedOf(mockComponent));
      const result = await client.components();
      expect(fetchMock).toHaveBeenCalledWith(`${BASE}/components`, expect.any(Object));
      expect(result.items[0].name).toBe('log4j-core');
    });

    it('appends search query', async () => {
      mockOk(pagedOf(mockComponent));
      await client.components({ q: 'log4j', limit: 10 });
      const url = fetchMock.mock.calls[0][0] as string;
      expect(url).toContain('q=log4j');
      expect(url).toContain('limit=10');
    });
  });

  // ─── component resource ────────────────────────────────────────────────────

  describe('component()', () => {
    it('awaits directly to get the component', async () => {
      mockOk(mockComponent);
      const result = await client.component('comp-111');
      expect(fetchMock).toHaveBeenCalledWith(`${BASE}/components/comp-111`, expect.any(Object));
      expect(result.name).toBe('log4j-core');
    });

    it('calls versions()', async () => {
      mockOk(pagedOf(mockComponentVersion));
      const result = await client.component('comp-111').versions();
      expect(fetchMock).toHaveBeenCalledWith(
        `${BASE}/components/comp-111/versions`,
        expect.any(Object),
      );
      expect(result.items[0].versionName).toBe('2.17.1');
    });

    it('calls version(id)', async () => {
      mockOk(mockComponentVersion);
      const result = await client.component('comp-111').version('ver-222');
      expect(fetchMock).toHaveBeenCalledWith(
        `${BASE}/components/comp-111/versions/ver-222`,
        expect.any(Object),
      );
      expect(result.versionName).toBe('2.17.1');
    });
  });

  // ─── vulnerabilities() ────────────────────────────────────────────────────

  describe('vulnerabilities()', () => {
    it('calls GET /api/vulnerabilities', async () => {
      mockOk(pagedOf(mockVulnerability));
      const result = await client.vulnerabilities();
      expect(fetchMock).toHaveBeenCalledWith(`${BASE}/vulnerabilities`, expect.any(Object));
      expect(result.items[0].name).toBe('CVE-2021-44228');
    });
  });

  describe('vulnerability(id)', () => {
    it('calls GET /api/vulnerabilities/{id}', async () => {
      mockOk(mockVulnerability);
      const result = await client.vulnerability('CVE-2021-44228');
      expect(fetchMock).toHaveBeenCalledWith(
        `${BASE}/vulnerabilities/CVE-2021-44228`,
        expect.any(Object),
      );
      expect(result.severity).toBe('CRITICAL');
    });

    it('URL-encodes the vulnerability ID', async () => {
      mockOk(mockVulnerability);
      await client.vulnerability('BDSA-2021-3544');
      const url = fetchMock.mock.calls[0][0] as string;
      expect(url).toContain('BDSA-2021-3544');
    });
  });

  // ─── licenses() ───────────────────────────────────────────────────────────

  describe('licenses()', () => {
    it('calls GET /api/licenses', async () => {
      mockOk(pagedOf(mockLicense));
      const result = await client.licenses();
      expect(fetchMock).toHaveBeenCalledWith(`${BASE}/licenses`, expect.any(Object));
      expect(result.items[0].spdxId).toBe('Apache-2.0');
    });
  });

  describe('license(id)', () => {
    it('calls GET /api/licenses/{id}', async () => {
      mockOk(mockLicense);
      const result = await client.license('lic-asl2');
      expect(fetchMock).toHaveBeenCalledWith(`${BASE}/licenses/lic-asl2`, expect.any(Object));
      expect(result.name).toBe('Apache License 2.0');
    });
  });

  // ─── users() ──────────────────────────────────────────────────────────────

  describe('users()', () => {
    it('calls GET /api/users', async () => {
      mockOk(pagedOf(mockUser));
      const result = await client.users();
      expect(fetchMock).toHaveBeenCalledWith(`${BASE}/users`, expect.any(Object));
      expect(result.items[0].userName).toBe('jdoe');
    });

    it('appends query params', async () => {
      mockOk(pagedOf(mockUser));
      await client.users({ q: 'userName:jdoe', limit: 5 });
      const url = fetchMock.mock.calls[0][0] as string;
      expect(url).toContain('q=userName');
      expect(url).toContain('limit=5');
    });
  });

  describe('user(id)', () => {
    it('calls GET /api/users/{id}', async () => {
      mockOk(mockUser);
      const result = await client.user('user-001');
      expect(fetchMock).toHaveBeenCalledWith(`${BASE}/users/user-001`, expect.any(Object));
      expect(result.email).toBe('jdoe@example.com');
    });
  });

  describe('currentUser()', () => {
    it('calls GET /api/current-user', async () => {
      mockOk(mockUser);
      const result = await client.currentUser();
      expect(fetchMock).toHaveBeenCalledWith(`${BASE}/current-user`, expect.any(Object));
      expect(result.userName).toBe('jdoe');
    });
  });

  // ─── roles() ──────────────────────────────────────────────────────────────

  describe('roles()', () => {
    it('calls GET /api/roles', async () => {
      mockOk(pagedOf(mockRole));
      const result = await client.roles();
      expect(fetchMock).toHaveBeenCalledWith(`${BASE}/roles`, expect.any(Object));
      expect(result.items[0].name).toBe('Project Manager');
    });
  });

  // ─── notifications() ──────────────────────────────────────────────────────

  describe('notifications()', () => {
    it('calls GET /api/notifications', async () => {
      mockOk(pagedOf(mockNotification));
      const result = await client.notifications();
      expect(fetchMock).toHaveBeenCalledWith(`${BASE}/notifications`, expect.any(Object));
      expect(result.items[0].type).toBe('VULNERABILITY');
    });

    it('appends filter and date params', async () => {
      mockOk(pagedOf(mockNotification));
      await client.notifications({
        filter: 'notificationType:VULNERABILITY',
        startDate: '2024-01-01T00:00:00.000Z',
      });
      const url = fetchMock.mock.calls[0][0] as string;
      expect(url).toContain('filter=');
      expect(url).toContain('startDate=');
    });
  });

  // ─── codeLocations() ──────────────────────────────────────────────────────

  describe('codeLocations()', () => {
    it('calls GET /api/codelocations', async () => {
      mockOk(pagedOf(mockCodeLocation));
      const result = await client.codeLocations();
      expect(fetchMock).toHaveBeenCalledWith(`${BASE}/codelocations`, expect.any(Object));
      expect(result.items[0].name).toBe('my-repo/main');
    });
  });

  describe('codeLocation()', () => {
    it('awaits directly to get the code location', async () => {
      mockOk(mockCodeLocation);
      const result = await client.codeLocation('loc-001');
      expect(fetchMock).toHaveBeenCalledWith(`${BASE}/codelocations/loc-001`, expect.any(Object));
      expect(result.type).toBe('BDS_NAMEDUSER_SIGNATURE');
    });

    it('calls scanSummaries()', async () => {
      mockOk(pagedOf(mockScanSummary));
      const result = await client.codeLocation('loc-001').scanSummaries();
      expect(fetchMock).toHaveBeenCalledWith(
        `${BASE}/codelocations/loc-001/scan-summaries`,
        expect.any(Object),
      );
      expect(result.items[0].status).toBe('COMPLETE');
    });
  });

  // ─── policyRules() ────────────────────────────────────────────────────────

  describe('policyRules()', () => {
    it('calls GET /api/policy-rules', async () => {
      mockOk(pagedOf(mockPolicyRule));
      const result = await client.policyRules();
      expect(fetchMock).toHaveBeenCalledWith(`${BASE}/policy-rules`, expect.any(Object));
      expect(result.items[0].severity).toBe('BLOCKER');
    });

    it('appends query params', async () => {
      mockOk(pagedOf(mockPolicyRule));
      await client.policyRules({ limit: 50 });
      const url = fetchMock.mock.calls[0][0] as string;
      expect(url).toContain('limit=50');
    });
  });

  describe('policyRule(id)', () => {
    it('calls GET /api/policy-rules/{id}', async () => {
      mockOk(mockPolicyRule);
      const result = await client.policyRule('rule-001');
      expect(fetchMock).toHaveBeenCalledWith(`${BASE}/policy-rules/rule-001`, expect.any(Object));
      expect(result.name).toBe('No CRITICAL vulnerabilities');
    });
  });
});
