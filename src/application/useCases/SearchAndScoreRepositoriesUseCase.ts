import {
  IRepositoryEntity,
  IScoredRepository,
} from '@application/entities/IRepositoryEntity';
import { IGitHubService } from '@application/services/types/IGitHubService';
import { IScoringService } from '@application/services/types/IScoringService';
import { IPagination } from '@shared/types/IPagination';
import { IUseCase } from '@shared/useCases';

export type ISearchAndScoreRepositoriesRequest = {
  earliestCreatedAt?: string;
  language?: string;
  page: number;
  size: number;
  forceCacheRefresh?: boolean;
};

export type ISearchAndScoreRepositoriesUseCase = IUseCase<
  ISearchAndScoreRepositoriesRequest,
  { data: IScoredRepository[]; pagination: IPagination }
>;

export class SearchAndScoreRepositoriesUseCase
  implements ISearchAndScoreRepositoriesUseCase
{
  constructor(
    private readonly githubService: IGitHubService,
    private readonly scoringService: IScoringService,
  ) {}

  public async execute(
    req: ISearchAndScoreRepositoriesRequest,
  ): Promise<{ data: IScoredRepository[]; pagination: IPagination }> {
    const { data, pagination } =
      await this.githubService.searchRepositories(req);

    return {
      data: data.map((repository: IRepositoryEntity) => ({
        ...repository,
        score: this.scoringService.computeScore(repository),
      })),
      pagination,
    };
  }
}
