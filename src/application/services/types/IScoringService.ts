import { IRepositoryEntity } from '@application/entities/IRepositoryEntity';

export type IScoringService = {
  computeScore: (repository: IRepositoryEntity) => number;
};
