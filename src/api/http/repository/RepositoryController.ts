import { Request, Response } from 'express';
import { PromiseResponse } from '@shared/types/IResponse';
import { IRepositoryController, ISearchRepositoriesResponse } from './types';
import { ISearchAndScoreRepositoriesUseCase } from '@application/useCases/SearchAndScoreRepositoriesUseCase';
import { validateQueryParams } from '@shared/utils/validateQueryParams';

export class RepositoryController implements IRepositoryController {
  constructor(
    private readonly searchAndScoreRepositoriesUseCase: ISearchAndScoreRepositoriesUseCase,
  ) {}

  async search(
    call: Request,
    _res: Response,
  ): PromiseResponse<ISearchRepositoriesResponse> {
    const queryParams = validateQueryParams(call.query, [
      'earliestCreatedAt',
      'language',
      'forceCacheRefresh',
    ]);

    const { data, pagination } =
      await this.searchAndScoreRepositoriesUseCase.execute({
        ...queryParams,
        page: Number(queryParams.page),
        size: Number(queryParams.size),
      });

    return {
      statusCode: 200,
      success: true,
      data: data,
      pagination,
    };
  }
}
