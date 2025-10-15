import { IPagination } from './IPagination';

export interface IResponse<T = unknown> {
  success: boolean;
  data?: T | T[];
  pagination?: IPagination;
  error?: string;
  statusCode?: number;
}

export type PromiseResponse<T = unknown> = Promise<IResponse<T>>;
