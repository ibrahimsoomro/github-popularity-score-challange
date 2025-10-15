import { ValidationError } from '@shared/errors/ValidationError';

export const validateQueryParams = (
  query: Record<string, any>,
  validFilterFields?: string[],
): Record<string, any> => {
  const validQueryParams = validFilterFields
    ? [...validFilterFields, 'page', 'size']
    : ['page', 'size'];

  const page = Number(query.page);
  const size = Number(query.size);

  if (isNaN(page) || page <= 0) {
    throw new ValidationError(`Invalid pageNumber: ${query.page}`);
  }

  if (isNaN(size) || size <= 0) {
    throw new ValidationError(`Invalid pageSize: ${query.size}`);
  }

  if (
    validQueryParams &&
    Object.keys(query).some((key) => !validQueryParams.includes(key))
  ) {
    throw new ValidationError(
      `Invalid query params: ${Object.keys(query)
        .filter((key) => !validQueryParams.includes(key))
        .join(', ')}`,
    );
  }

  return query;
};
