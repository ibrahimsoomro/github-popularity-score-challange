import { Request, Response } from 'express';
import { type Static } from '@sinclair/typebox';
import { PromiseResponse } from '@shared/types/IResponse';
import { SearchRepositoriesResponseSchema } from '@api/http/docs/schemas/repository/SearchRepositoriesSchema';

export type ISearchRepositoriesResponse = Static<
  typeof SearchRepositoriesResponseSchema
>;

export interface IRepositoryController {
  search(
    call: Request,
    res: Response,
  ): PromiseResponse<ISearchRepositoriesResponse>;
}
