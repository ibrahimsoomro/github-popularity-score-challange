import { OpenAPIV3 } from 'express-openapi-validator/dist/framework/types';
import { SearchRepositoriesResponseSchema } from '../schemas/repository/SearchRepositoriesSchema';
import { ErrorResponseSchema } from '../schemas/ErrorResponseSchema';

export const RepositoryPaths: OpenAPIV3.PathsObject = {
  '/repositories/popularity': {
    get: {
      summary: 'Search repositories',
      operationId: 'searchRepositories',
      parameters: [
        {
          name: 'earliestCreatedAt',
          in: 'query',
          description: 'Earliest created at',
          required: false,
          schema: {
            type: 'string',
            format: 'date',
          },
        },
        {
          name: 'language',
          in: 'query',
          description: 'Language',
          required: false,
          schema: {
            type: 'string',
          },
        },
        {
          name: 'page',
          in: 'query',
          description: 'Page',
          required: true,
          schema: {
            type: 'integer',
            minimum: 1,
            default: 1,
          },
        },
        {
          name: 'size',
          in: 'query',
          description: 'Size',
          required: true,
          schema: {
            type: 'integer',
            minimum: 1,
            maximum: 100,
            default: 10,
          },
        },
        {
          name: 'forceCacheRefresh',
          in: 'query',
          description: 'Force cache refresh',
          required: false,
          schema: {
            type: 'boolean',
            default: false,
          },
        },
      ],
      responses: {
        '200': {
          description: 'Search repositories successfully',
          content: {
            'application/json': {
              schema: SearchRepositoriesResponseSchema,
            },
          },
        },
        '400': {
          description: 'Bad request',
          content: {
            'application/json': {
              schema: ErrorResponseSchema,
            },
          },
        },
        '404': {
          description: 'Not found',
          content: {
            'application/json': {
              schema: ErrorResponseSchema,
            },
          },
        },
        '500': {
          description: 'Internal server error',
          content: {
            'application/json': {
              schema: ErrorResponseSchema,
            },
          },
        },
      },
    },
  },
};
