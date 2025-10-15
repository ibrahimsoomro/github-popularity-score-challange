import { TObject, Type } from '@sinclair/typebox';
import { OpenAPIV3 } from 'express-openapi-validator/dist/framework/types';

// Convert to a static schema instead of a function
export const ErrorResponseSchema: TObject = Type.Object(
  {
    success: Type.Boolean(),
    message: Type.String(),
    stack: Type.Optional(Type.String()),
  },
  {
    additionalProperties: false,
    title: 'ErrorResponse',
  },
);

// Helper function for OpenAPI references
export const ErrorResponseRef = (): OpenAPIV3.ReferenceObject => {
  return { $ref: '#/components/schemas/ErrorResponse' };
};
