import { Type } from '@sinclair/typebox';

export const RepositorySchema = Type.Object(
  {
    id: Type.Integer(),
    name: Type.String(),
    fullName: Type.String(),
    description: Type.Optional(Type.String()),
    url: Type.String(),
    stars: Type.Integer(),
    forks: Type.Integer(),
    language: Type.Optional(Type.String()),
    pushedAt: Type.String({ format: 'date-time' }),
    updatedAt: Type.String({ format: 'date-time' }),
    createdAt: Type.String({ format: 'date-time' }),
    score: Type.Number(),
  },
  {
    additionalProperties: false,
    description: 'Repository schema',
    title: 'Repository',
    $id: '#/components/schemas/Repository',
  },
);
