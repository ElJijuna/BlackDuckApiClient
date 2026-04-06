import { Security } from '../../src/security/Security';

const API_URL = 'https://blackduck.example.com';
const TOKEN = 'my-api-token';

describe('Security', () => {
  it('throws TypeError for an invalid apiUrl', () => {
    expect(() => new Security('not-a-url', TOKEN)).toThrow(TypeError);
  });

  it('strips trailing slash from apiUrl', () => {
    const security = new Security(`${API_URL}/`, TOKEN);
    expect(security.getApiUrl()).toBe(API_URL);
  });

  it('returns the apiUrl without trailing slash', () => {
    const security = new Security(API_URL, TOKEN);
    expect(security.getApiUrl()).toBe(API_URL);
  });

  it('builds the authorization header as "token <token>"', () => {
    const security = new Security(API_URL, TOKEN);
    expect(security.getAuthorizationHeader()).toBe(`token ${TOKEN}`);
  });

  it('returns all required headers', () => {
    const security = new Security(API_URL, TOKEN);
    const headers = security.getHeaders();
    expect(headers['Authorization']).toBe(`token ${TOKEN}`);
    expect(headers['Content-Type']).toBe('application/json');
    expect(headers['Accept']).toBe('application/json');
  });
});
