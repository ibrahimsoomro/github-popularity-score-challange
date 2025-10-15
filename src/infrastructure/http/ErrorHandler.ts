import { Response } from 'express';
import { BadRequest } from 'express-openapi-validator/dist/openapi.validator';

export class AppError extends Error {
  constructor(
    public readonly message: string,
    public readonly statusCode: number = 500,
  ) {
    super(message);
    this.name = this.constructor.name;
  }
}

interface ErrorResponse {
  success: boolean;
  message: string;
  stack?: string;
}

export const errorHandler = (err: Error | AppError, res: Response): void => {
  const response: ErrorResponse = {
    success: false,
    message: err.message || 'Internal Server Error',
  };

  // Add stack trace in development
  if (process.env.NODE_ENV !== 'prod') {
    response.stack = err.stack;
  }

  // Handle known errors
  if (err instanceof AppError) {
    res.status(err.statusCode).json(response);
    return;
  }

  if (err instanceof BadRequest) {
    res.status(400).json(response);
    return;
  }

  const statusCode = err instanceof AppError ? err.statusCode : 500;

  // Handle unknown errors
  res.status(statusCode).json(response);
};
