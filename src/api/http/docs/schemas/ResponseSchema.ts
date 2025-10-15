import {
  Type,
  TObject,
  TBoolean,
  TOptional,
  TString,
  TNumber,
} from '@sinclair/typebox';

type IResponseSchema = {
  success: TBoolean;
  statusCode: TNumber;
  error?: TOptional<TString>;
  pagination?: any;
  data?: any;
};

export const ResponseSchema = (
  responseTitle: string,
  schema?: any,
  paginationSchema?: any,
): TObject => {
  let responseSchema: IResponseSchema = {
    success: Type.Boolean(),
    statusCode: Type.Number(),
    error: Type.Optional(Type.String()),
    data: Type.Optional(schema),
  };

  if (paginationSchema) {
    responseSchema = {
      ...responseSchema,
      pagination: Type.Optional(Type.Ref(paginationSchema as TObject)),
    };
  }

  return Type.Object(responseSchema, {
    additionalProperties: false,
    title: responseTitle,
  });
};
