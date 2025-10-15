import { SearchAndScoreRepositoriesUseCase } from '../SearchAndScoreRepositoriesUseCase';
import { IRepositoryEntity } from '@application/entities/IRepositoryEntity';
import { IGitHubService } from '@application/services/types/IGitHubService';
import { IScoringService } from '@application/services/types/IScoringService';

describe('SearchAndScoreRepositoriesUseCase', () => {
  let useCase: SearchAndScoreRepositoriesUseCase;
  let mockGithubService: jest.Mocked<IGitHubService>;
  let mockScoringService: jest.Mocked<IScoringService>;

  const mockRepositories: IRepositoryEntity[] = [
    {
      id: 1,
      name: 'repo1',
      fullName: 'user/repo1',
      description: 'Test repository 1',
      url: 'https://github.com/user/repo1',
      stars: 100,
      forks: 50,
      language: 'TypeScript',
      pushedAt: new Date('2023-01-01'),
      updatedAt: new Date('2023-01-01'),
      createdAt: new Date('2022-01-01'),
    },
    {
      id: 2,
      name: 'repo2',
      fullName: 'user/repo2',
      description: 'Test repository 2',
      url: 'https://github.com/user/repo2',
      stars: 200,
      forks: 100,
      language: 'JavaScript',
      pushedAt: new Date('2023-06-01'),
      updatedAt: new Date('2023-06-01'),
      createdAt: new Date('2022-02-01'),
    },
  ];

  const mockPagination = {
    total: 100,
    page: 1,
    size: 10,
    totalPages: 10,
  };

  beforeEach(() => {
    mockGithubService = {
      searchRepositories: jest.fn(),
    } as any;

    mockScoringService = {
      computeScore: jest.fn(),
    } as any;

    useCase = new SearchAndScoreRepositoriesUseCase(
      mockGithubService,
      mockScoringService,
    );

    mockGithubService.searchRepositories.mockResolvedValue({
      data: mockRepositories,
      pagination: mockPagination,
    });

    mockScoringService.computeScore.mockImplementation((repo) => {
      return repo.stars / 10;
    });
  });

  it('should call githubService with the correct parameters', async () => {
    const request = {
      earliestCreatedAt: '2020-01-01',
      language: 'TypeScript',
      page: 2,
      size: 20,
    };

    await useCase.execute(request);

    expect(mockGithubService.searchRepositories).toHaveBeenCalledWith(request);
  });

  it('should call scoringService for each repository', async () => {
    await useCase.execute({ page: 1, size: 10 });

    expect(mockScoringService.computeScore).toHaveBeenCalledTimes(
      mockRepositories.length,
    );
    mockRepositories.forEach((repo) => {
      expect(mockScoringService.computeScore).toHaveBeenCalledWith(repo);
    });
  });

  it('should return repositories with scores and original pagination', async () => {
    const result = await useCase.execute({ page: 1, size: 10 });

    expect(result).toHaveProperty('data');
    expect(result).toHaveProperty('pagination');

    expect(result.pagination).toEqual(mockPagination);

    expect(result.data).toHaveLength(mockRepositories.length);
    result.data.forEach((scoredRepo, index) => {
      const originalRepo = mockRepositories[index];

      Object.keys(originalRepo).forEach((key) => {
        expect(scoredRepo[key as keyof typeof originalRepo]).toEqual(
          originalRepo[key as keyof typeof originalRepo],
        );
      });

      expect(scoredRepo).toHaveProperty('score');
      expect(scoredRepo.score).toBe(originalRepo.stars / 10);
    });
  });

  it('should handle empty repository results', async () => {
    mockGithubService.searchRepositories.mockResolvedValueOnce({
      data: [],
      pagination: { ...mockPagination, total: 0, totalPages: 0 },
    });

    const result = await useCase.execute({ page: 1, size: 10 });

    expect(result.data).toEqual([]);
    expect(result.pagination.total).toBe(0);
    expect(mockScoringService.computeScore).not.toHaveBeenCalled();
  });

  it('should propagate errors from githubService', async () => {
    const testError = new Error('GitHub API error');
    mockGithubService.searchRepositories.mockRejectedValueOnce(testError);

    await expect(useCase.execute({ page: 1, size: 10 })).rejects.toThrow(
      testError,
    );
  });
});
