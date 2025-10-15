import { Router } from 'express';
import { asyncHandler } from '@infrastructure/http/asyncHandler';
import { RepositoryController } from './RepositoryController';
import { SearchAndScoreRepositoriesUseCase } from '@application/useCases/SearchAndScoreRepositoriesUseCase';
import { GithubService } from '@application/services/GithubService';
import { ScoringService } from '@application/services/ScoringService';

export const repositoryRouter = Router();

const githubService = new GithubService();
const scoringService = new ScoringService();
const repositoryRepositoriesUseCase = new SearchAndScoreRepositoriesUseCase(
  githubService,
  scoringService,
);
const repositoryController = new RepositoryController(
  repositoryRepositoriesUseCase,
);

repositoryRouter.get(
  '/popularity',
  asyncHandler(({ req, res }) => repositoryController.search(req, res)),
);
