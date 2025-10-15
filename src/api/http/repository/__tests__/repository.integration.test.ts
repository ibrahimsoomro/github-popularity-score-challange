import request from 'supertest';
import { app } from '@api/http/app';
import { githubClient } from '@infrastructure/github/githubClient';
import { cacheService } from '@infrastructure/cache/RedisCacheService';
import { IScoredRepository } from '@application/entities/IRepositoryEntity';
jest.mock('@infrastructure/github/githubClient', () => ({
  githubClient: {
    rest: {
      search: {
        repos: jest.fn(),
      },
    },
  },
}));
jest.mock('@infrastructure/cache/RedisCacheService');

describe('Repository API Integration', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('GET /api/v1/repositories/popularity', () => {
    it('should return 200 with valid query params', async () => {
      (cacheService.get as jest.Mock).mockResolvedValue(null);
      (githubClient.rest.search.repos as jest.Mock).mockResolvedValue({
        data: {
          total_count: 1,
          items: [
            {
              id: 1,
              name: 'test',
              full_name: 'user/test',
              description: 'Test',
              html_url: 'https://github.com/user/test',
              stargazers_count: 100,
              forks_count: 50,
              language: 'TypeScript',
              pushed_at: '2023-01-01T00:00:00Z',
              updated_at: '2023-01-01T00:00:00Z',
              created_at: '2022-01-01T00:00:00Z',
            },
          ],
        },
      });

      const response = await request(app)
        .get('/api/v1/repositories/popularity')
        .query({ language: 'TypeScript', page: 1, size: 10 });

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data).toBeInstanceOf(Array<IScoredRepository>);
      expect(response.body.data[0]).toHaveProperty('score');
    });

    it('should return 400 for invalid page number', async () => {
      const response = await request(app)
        .get('/api/v1/repositories/popularity')
        .query({ page: 0 }); // Invalid - page must be >= 1

      expect(response.status).toBe(400);
    });

    it('should return 400 for invalid size', async () => {
      const response = await request(app)
        .get('/api/v1/repositories/popularity')
        .query({ size: 101 }); // Invalid - size max is 100

      expect(response.status).toBe(400);
    });

    it('should handle GitHub API errors gracefully', async () => {
      (cacheService.get as jest.Mock).mockResolvedValue(null);
      (githubClient.rest.search.repos as jest.Mock).mockRejectedValue(
        new Error('GitHub API error'),
      );

      const response = await request(app)
        .get('/api/v1/repositories/popularity')
        .query({ page: 1, size: 10 });

      expect(response.status).toBe(500);
    });
  });

  describe('GET /health', () => {
    it('should return 200', async () => {
      const response = await request(app).get('/health');
      expect(response.status).toBe(200);
    });
  });

  describe('GET /readiness', () => {
    it('should return 200 when not shutting down', async () => {
      const response = await request(app).get('/readiness');
      expect(response.status).toBe(200);
    });
  });
});
