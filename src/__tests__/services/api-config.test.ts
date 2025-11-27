import { createApiUrl } from '../../infrastructure/services/api-config';

describe('API Configuration', () => {
  const originalEnv = process.env;

  beforeEach(() => {
    jest.resetModules();
    process.env = { ...originalEnv };
  });

  afterAll(() => {
    process.env = originalEnv;
  });

  describe('createApiUrl', () => {
    it('creates correct API URL with endpoint', () => {
      const url = createApiUrl('/users');
      expect(url).toContain('/users');
      expect(url).toMatch(/^http/);
    });

    it('handles endpoints without leading slash', () => {
      const url1 = createApiUrl('/projects');
      const url2 = createApiUrl('projects');
      expect(url1).toBe(url2);
    });

    it('creates URL for nested endpoints', () => {
      const url = createApiUrl('/projects/1/tasks');
      expect(url).toContain('/projects/1/tasks');
    });

    it('handles query parameters', () => {
      const url = createApiUrl('/users?status=active');
      expect(url).toContain('?status=active');
    });

    it('returns valid HTTP URL', () => {
      const url = createApiUrl('/test');
      expect(url).toMatch(/^https?:\/\//);
    });
  });
});
