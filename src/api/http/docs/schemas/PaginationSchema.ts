import { Type } from '@sinclair/typebox';

export type IPaginationSchema = {
  page: number;
  size: number;
  total: number;
  totalPages: number;
};

export const PaginationSchema = Type.Object(
  {
    page: Type.Integer(),
    size: Type.Integer(),
    total: Type.Integer(),
    totalPages: Type.Integer(),
  },
  {
    additionalProperties: false,
    title: 'Pagination',
    $id: '#/components/schemas/Pagination',
  },
);
