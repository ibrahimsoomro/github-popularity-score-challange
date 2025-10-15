import { OpenAPIV3 } from 'express-openapi-validator/dist/framework/types';

import { RepositoryPaths } from './paths/RepositoryPaths';

import { ErrorResponseSchema } from './schemas/ErrorResponseSchema';
import { RepositorySchema } from './schemas/repository/RepositorySchema';
import { PaginationSchema } from './schemas/PaginationSchema';

export const apiSpec: OpenAPIV3.DocumentV3 = {
  openapi: '3.0.0',
  info: {
    title: 'Backend Challenge API Spec',
    version: '1.0.0',
  },
  servers: [
    {
      url: 'http://localhost:50052/api/v1',
    },
  ],
  components: {
    securitySchemes: {},
    schemas: {
      Repository: RepositorySchema as OpenAPIV3.SchemaObject,
      ErrorResponse: ErrorResponseSchema as OpenAPIV3.SchemaObject,
      Pagination: PaginationSchema as OpenAPIV3.SchemaObject,
    },
  },
  paths: {
    ...RepositoryPaths,
  } as OpenAPIV3.PathsObject,
};
