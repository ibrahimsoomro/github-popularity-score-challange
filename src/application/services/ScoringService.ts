import { differenceInDays } from 'date-fns';
import { IRepositoryEntity } from '@application/entities/IRepositoryEntity';
import { IScoringService } from './types/IScoringService';

interface IScoreWeights {
  wStars: number;
  wForks: number;
  wRecency: number;
  halfLifeDays: number;
}

const DEFAULT_WEIGHTS: IScoreWeights = {
  wStars: 3,
  wForks: 1,
  wRecency: 5,
  halfLifeDays: 365,
};

export class ScoringService implements IScoringService {
  computeScore(
    repository: IRepositoryEntity,
    weights: IScoreWeights = DEFAULT_WEIGHTS,
  ): number {
    const { wStars, wForks, wRecency, halfLifeDays } = weights;

    const { stars, forks, pushedAt } = repository;

    // Stars & forks -> log-scaled
    const starScore = Math.log(1 + (stars || 0));
    const forkScore = Math.log(1 + (forks || 0));

    // Recency decay -> exponential drop-off
    const daysSinceUpdate = differenceInDays(new Date(), new Date(pushedAt));
    const recencyScore = Math.exp(-daysSinceUpdate / halfLifeDays);

    return (
      Math.round(
        (wStars * starScore + wForks * forkScore + wRecency * recencyScore) *
          100,
      ) / 100
    );
  }
}
