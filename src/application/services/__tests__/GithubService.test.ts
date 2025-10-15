import { GithubService } from '../GithubService';
import { githubClient } from '@infrastructure/github/githubClient';
import { cacheService } from '@infrastructure/cache/RedisCacheService';
import { IRepositoryEntity } from '@application/entities/IRepositoryEntity';
import { IPagination } from '@shared/types/IPagination';

jest.mock('@infrastructure/github/githubClient', () => ({
  githubClient: {
    rest: {
      search: {
        repos: jest.fn(),
      },
    },
  },
}));

jest.mock('@infrastructure/cache/RedisCacheService', () => ({
  cacheService: {
    get: jest.fn(),
    set: jest.fn(),
  },
}));

describe('GithubService', () => {
  let githubService: GithubService;
  const originalEnv = process.env;
  const mockCacheTtl = '300';

  const mockGithubResponse = {
    data: {
      total_count: 2,
      items: [
        {
          id: 123,
          name: 'test-repo-1',
          full_name: 'user/test-repo-1',
          description: 'Test repository 1',
          html_url: 'https://github.com/user/test-repo-1',
          stargazers_count: 100,
          forks_count: 50,
          language: 'TypeScript',
          pushed_at: '2023-01-01T00:00:00Z',
          updated_at: '2023-01-01T00:00:00Z',
          created_at: '2022-01-01T00:00:00Z',
        },
        {
          id: 456,
          name: 'test-repo-2',
          full_name: 'user/test-repo-2',
          description: null,
          html_url: 'https://github.com/user/test-repo-2',
          stargazers_count: 200,
          forks_count: 100,
          language: 'JavaScript',
          pushed_at: '2023-02-01T00:00:00Z',
          updated_at: '2023-02-01T00:00:00Z',
          created_at: '2022-02-01T00:00:00Z',
        },
      ],
    },
  };

  const expectedRepositories: IRepositoryEntity[] = [
    {
      id: 123,
      name: 'test-repo-1',
      fullName: 'user/test-repo-1',
      description: 'Test repository 1',
      url: 'https://github.com/user/test-repo-1',
      stars: 100,
      forks: 50,
      language: 'TypeScript',
      pushedAt: new Date('2023-01-01T00:00:00Z'),
      updatedAt: new Date('2023-01-01T00:00:00Z'),
      createdAt: new Date('2022-01-01T00:00:00Z'),
    },
    {
      id: 456,
      name: 'test-repo-2',
      fullName: 'user/test-repo-2',
      description: undefined,
      url: 'https://github.com/user/test-repo-2',
      stars: 200,
      forks: 100,
      language: 'JavaScript',
      pushedAt: new Date('2023-02-01T00:00:00Z'),
      updatedAt: new Date('2023-02-01T00:00:00Z'),
      createdAt: new Date('2022-02-01T00:00:00Z'),
    },
  ];

  const expectedPagination: IPagination = {
    total: 2,
    page: 1,
    size: 10,
    totalPages: 1,
  };

  const expectedResult = {
    data: expectedRepositories,
    pagination: expectedPagination,
  };

  beforeEach(() => {
    jest.resetAllMocks();
    process.env = { ...originalEnv, CACHE_TTL_SECONDS: mockCacheTtl };
    githubService = new GithubService();
  });

  afterAll(() => {
    process.env = originalEnv;
  });

  describe('searchRepositories', () => {
    it('should return cached results when available', async () => {
      (cacheService.get as jest.Mock).mockResolvedValueOnce(expectedResult);

      const result = await githubService.searchRepositories({
        page: 1,
        size: 10,
      });

      expect(cacheService.get).toHaveBeenCalledWith('github:repos:::1:10');
      expect(githubClient.rest.search.repos).not.toHaveBeenCalled();
      expect(result).toEqual(expectedResult);
    });

    it('should fetch from GitHub API when cache is empty', async () => {
      (cacheService.get as jest.Mock).mockResolvedValueOnce(null);
      (githubClient.rest.search.repos as jest.Mock).mockResolvedValueOnce(
        mockGithubResponse,
      );

      const result = await githubService.searchRepositories({
        page: 1,
        size: 10,
      });

      expect(cacheService.get).toHaveBeenCalledWith('github:repos:::1:10');
      expect(githubClient.rest.search.repos).toHaveBeenCalledWith({
        q: 'stars:>0',
        per_page: 10,
        page: 1,
      });
      expect(result.data).toHaveLength(2);
      expect(result.data[0].id).toBe(123);
      expect(result.data[1].id).toBe(456);
    });

    it('should build correct search query with all parameters', async () => {
      (cacheService.get as jest.Mock).mockResolvedValueOnce(null);
      (githubClient.rest.search.repos as jest.Mock).mockResolvedValueOnce(
        mockGithubResponse,
      );

      const createdDate = '2022-01-01';
      await githubService.searchRepositories({
        earliestCreatedAt: createdDate,
        language: 'TypeScript',
        page: 2,
        size: 20,
      });

      expect(githubClient.rest.search.repos).toHaveBeenCalledWith({
        q: 'created:>=2022-01-01 language:TypeScript',
        per_page: 20,
        page: 2,
      });
    });

    it('should handle date strings for earliestCreatedAt', async () => {
      (cacheService.get as jest.Mock).mockResolvedValueOnce(null);
      (githubClient.rest.search.repos as jest.Mock).mockResolvedValueOnce(
        mockGithubResponse,
      );

      await githubService.searchRepositories({
        earliestCreatedAt: '2022-01-01',
        page: 1,
        size: 10,
      });

      expect(githubClient.rest.search.repos).toHaveBeenCalledWith({
        q: 'created:>=2022-01-01',
        per_page: 10,
        page: 1,
      });
    });

    it('should save results to cache with correct TTL', async () => {
      (cacheService.get as jest.Mock).mockResolvedValueOnce(null);
      (githubClient.rest.search.repos as jest.Mock).mockResolvedValueOnce(
        mockGithubResponse,
      );

      await githubService.searchRepositories({
        page: 1,
        size: 10,
      });

      expect(cacheService.set).toHaveBeenCalledWith(
        'github:repos:::1:10',
        expect.objectContaining({
          data: expect.any(Array),
          pagination: expect.any(Object),
        }),
        300,
      );
    });

    it('should enforce pagination limits', async () => {
      (cacheService.get as jest.Mock).mockResolvedValueOnce(null);
      (githubClient.rest.search.repos as jest.Mock).mockResolvedValueOnce(
        mockGithubResponse,
      );

      await githubService.searchRepositories({
        page: -1,
        size: 500,
      });

      expect(githubClient.rest.search.repos).toHaveBeenCalledWith({
        q: 'stars:>0',
        per_page: 100,
        page: 1,
      });
    });

    it('should handle small page sizes', async () => {
      (cacheService.get as jest.Mock).mockResolvedValueOnce(null);
      (githubClient.rest.search.repos as jest.Mock).mockResolvedValueOnce(
        mockGithubResponse,
      );

      await githubService.searchRepositories({
        page: 1,
        size: 1,
      });

      expect(githubClient.rest.search.repos).toHaveBeenCalledWith({
        q: 'stars:>0',
        per_page: 2,
        page: 1,
      });
    });

    it('should generate correct cache keys', async () => {
      (cacheService.get as jest.Mock).mockResolvedValueOnce(null);
      (githubClient.rest.search.repos as jest.Mock).mockResolvedValueOnce(
        mockGithubResponse,
      );

      const params = {
        earliestCreatedAt: '2022-01-01',
        language: 'TypeScript',
        page: 2,
        size: 20,
      };

      await githubService.searchRepositories(params);

      const expectedCacheKey = 'github:repos:2022-01-01:TypeScript:2:20';
      expect(cacheService.get).toHaveBeenCalledWith(expectedCacheKey);
      expect(cacheService.set).toHaveBeenCalledWith(
        expectedCacheKey,
        expect.anything(),
        300,
      );
    });

    it('should propagate and log API errors', async () => {
      (cacheService.get as jest.Mock).mockResolvedValueOnce(null);
      const testError = new Error('API error');
      (githubClient.rest.search.repos as jest.Mock).mockRejectedValueOnce(
        testError,
      );

      const consoleSpy = jest.spyOn(console, 'log');

      await expect(
        githubService.searchRepositories({ page: 1, size: 10 }),
      ).rejects.toThrow(testError);

      expect(consoleSpy).toHaveBeenCalledWith(
        expect.stringContaining(
          'Error searching GitHub repositories: API error',
        ),
      );

      consoleSpy.mockRestore();
    });

    it('should skip cache when forceCacheRefresh is true', async () => {
      (githubClient.rest.search.repos as jest.Mock).mockResolvedValueOnce(
        mockGithubResponse,
      );

      await githubService.searchRepositories(
        {
          page: 1,
          size: 10,
          forceCacheRefresh: true,
        },
      );

      expect(cacheService.get).not.toHaveBeenCalled();
      expect(githubClient.rest.search.repos).toHaveBeenCalled();
    });

    it('should throw error when repository item is not an object', async () => {
      (cacheService.get as jest.Mock).mockResolvedValueOnce(null);
      (githubClient.rest.search.repos as jest.Mock).mockResolvedValueOnce({
        data: {
          total_count: 1,
          items: [null], // Invalid item - not an object
        },
      });

      const consoleSpy = jest.spyOn(console, 'log');

      await expect(
        githubService.searchRepositories({ page: 1, size: 10 }),
      ).rejects.toThrow('Repository item is not an object');

      expect(consoleSpy).toHaveBeenCalledWith(
        'Repository item is not an object',
      );

      consoleSpy.mockRestore();
    });

    it('should throw error when repository item has invalid property types', async () => {
      (cacheService.get as jest.Mock).mockResolvedValueOnce(null);
      (githubClient.rest.search.repos as jest.Mock).mockResolvedValueOnce({
        data: {
          total_count: 1,
          items: [
            {
              id: 'not-a-number', // Invalid - should be number
              name: 'test-repo',
              full_name: 'user/test-repo',
              description: 'Test repo',
              html_url: 'https://github.com/user/test-repo',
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

      const consoleSpy = jest.spyOn(console, 'log');

      await expect(
        githubService.searchRepositories({ page: 1, size: 10 }),
      ).rejects.toThrow('Repository item is not valid');

      expect(consoleSpy).toHaveBeenCalledWith('Repository item is not valid');

      consoleSpy.mockRestore();
    });

    it('should throw error when repository item is missing required properties', async () => {
      (cacheService.get as jest.Mock).mockResolvedValueOnce(null);
      (githubClient.rest.search.repos as jest.Mock).mockResolvedValueOnce({
        data: {
          total_count: 1,
          items: [
            {
              id: 123,
              name: 'test-repo',
              // Missing full_name and other required properties
            },
          ],
        },
      });

      const consoleSpy = jest.spyOn(console, 'log');

      await expect(
        githubService.searchRepositories({ page: 1, size: 10 }),
      ).rejects.toThrow('Repository item is not valid');

      expect(consoleSpy).toHaveBeenCalledWith('Repository item is not valid');

      consoleSpy.mockRestore();
    });
  });
});
