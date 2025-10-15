import { Type } from '@sinclair/typebox';
import { RepositorySchema } from './RepositorySchema';
import { ResponseSchema } from '../ResponseSchema';
import { PaginationSchema } from '../PaginationSchema';

export const SearchRepositoriesResponseSchema = ResponseSchema(
  'SearchRepositories',
  Type.Array(RepositorySchema),
  PaginationSchema,
);
