import { AppError } from '@shared/errors/AppError';

export class GithubServiceError extends AppError {
  constructor(message: string) {
    super(message, 500);
    this.name = 'GithubServiceError';
  }
}
