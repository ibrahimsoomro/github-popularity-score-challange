import { githubClient } from '@infrastructure/github/githubClient';
import {
  IGitHubService,
  ISearchRepositoriesParams,
} from './types/IGitHubService';
import { IRepositoryEntity } from '@application/entities/IRepositoryEntity';
import { IPagination } from '@shared/types/IPagination';
import { cacheService } from '@infrastructure/cache/RedisCacheService';
import { GithubServiceError } from '@shared/errors/GithubServiceError';

interface IGitHubRepositoryItem {
  id: number;
  name: string;
  full_name: string;
  description: string | null;
  html_url: string;
  stargazers_count: number;
  forks_count: number;
  language: string | null;
  pushed_at: string;
  updated_at: string;
  created_at: string;
}

export class GithubService implements IGitHubService {
  private generateCacheKey(params: ISearchRepositoriesParams): string {
    const { earliestCreatedAt, language, page, size } = params;
    return `github:repos:${earliestCreatedAt || ''}:${language || ''}:${page}:${size}`;
  }

  async searchRepositories(
    params: ISearchRepositoriesParams,
  ): Promise<{ data: IRepositoryEntity[]; pagination: IPagination }> {
    const { forceCacheRefresh, earliestCreatedAt, language, page, size } =
      params;

    const cacheKey = this.generateCacheKey(params);

    if (!forceCacheRefresh) {
      const cachedResult = await cacheService.get<{
        data: IRepositoryEntity[];
        pagination: IPagination;
      }>(cacheKey);
      if (cachedResult) {
        return cachedResult;
      }
    }

    const q: string[] = [];

    if (earliestCreatedAt) {
      q.push(`created:>=${earliestCreatedAt}`);
    }
    if (language) q.push(`language:${language}`);
    if (q.length === 0) q.push('stars:>0');

    const actualPerPage = Math.min(Math.max(size, 2), 100);
    const actualPage = Math.max(page, 1);

    try {
      const res = await githubClient.rest.search.repos({
        q: q.join(' '),
        per_page: actualPerPage,
        page: actualPage,
      });

      const data = res.data.items.map((item: unknown) => {
        this.validateRepositoryItem(item);

        return {
          id: item.id,
          name: item.name,
          fullName: item.full_name,
          description: item.description ?? undefined,
          url: item.html_url,
          stars: item.stargazers_count,
          forks: item.forks_count,
          language: item.language ?? undefined,
          pushedAt: item.pushed_at,
          updatedAt: item.updated_at,
          createdAt: item.created_at,
        };
      });

      const total = res.data.total_count;

      const result = {
        data,
        pagination: {
          total,
          page,
          size,
          totalPages: Math.ceil(total / size),
        },
      };

      await cacheService.set(
        cacheKey,
        result,
        Number(process.env.CACHE_TTL_SECONDS),
      );

      return result;
    } catch (error) {
      if (error instanceof Error) {
        console.log(`Error searching GitHub repositories: ${error.message}`);
      }
      throw error;
    }
  }

  private validateRepositoryItem(
    item: unknown,
  ): asserts item is IGitHubRepositoryItem {
    if (!item || typeof item !== 'object') {
      console.log('Repository item is not an object');
      throw new GithubServiceError('Repository item is not an object');
    }

    const obj = item as Record<string, unknown>;

    if (
      typeof obj.id === 'number' &&
      typeof obj.name === 'string' &&
      typeof obj.full_name === 'string' &&
      (typeof obj.description === 'string' || obj.description === null) &&
      typeof obj.html_url === 'string' &&
      typeof obj.stargazers_count === 'number' &&
      typeof obj.forks_count === 'number' &&
      (typeof obj.language === 'string' || obj.language === null) &&
      typeof obj.pushed_at === 'string' &&
      typeof obj.updated_at === 'string' &&
      typeof obj.created_at === 'string'
    ) {
      return;
    } else {
      console.log('Repository item is not valid');
      throw new GithubServiceError('Repository item is not valid');
    }
  }
}

export const githubService = new GithubService();
