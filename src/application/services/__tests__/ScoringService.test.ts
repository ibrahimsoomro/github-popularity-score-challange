import { ScoringService } from '../ScoringService';
import { IRepositoryEntity } from '@application/entities/IRepositoryEntity';
import { subDays } from 'date-fns';

describe('ScoringService', () => {
  let scoringService: ScoringService;
  let baseRepository: IRepositoryEntity;

  beforeEach(() => {
    scoringService = new ScoringService();

    baseRepository = {
      id: 1,
      name: 'test-repo',
      fullName: 'test-user/test-repo',
      description: 'Test repository',
      url: 'https://github.com/test-user/test-repo',
      stars: 100,
      forks: 50,
      language: 'TypeScript',
      pushedAt: new Date(),
      updatedAt: new Date(),
      createdAt: new Date(2020, 0, 1),
    };
  });

  describe('computeScore', () => {
    it('should compute score using default weights', () => {
      const score = scoringService.computeScore(baseRepository);

      const wStars = 3;
      const wForks = 1;
      const wRecency = 5;

      const starScore = Math.log(1 + baseRepository.stars);
      const forkScore = Math.log(1 + baseRepository.forks);
      const recencyScore = Math.exp(0);

      const expectedScore =
        Math.round(
          (wStars * starScore + wForks * forkScore + wRecency * recencyScore) *
            100,
        ) / 100;

      expect(score).toBeCloseTo(expectedScore, 2);
    });

    it('should compute score using custom weights', () => {
      const customWeights = {
        wStars: 5,
        wForks: 2,
        wRecency: 3,
        halfLifeDays: 180,
      };

      const score = scoringService.computeScore(baseRepository, customWeights);

      const starScore = Math.log(1 + baseRepository.stars);
      const forkScore = Math.log(1 + baseRepository.forks);
      const recencyScore = Math.exp(0);

      const expectedScore =
        Math.round(
          (customWeights.wStars * starScore +
            customWeights.wForks * forkScore +
            customWeights.wRecency * recencyScore) *
            100,
        ) / 100;

      expect(score).toBeCloseTo(expectedScore, 2);
    });

    it('should handle repositories with 0 stars and 0 forks', () => {
      const zeroRepo = {
        ...baseRepository,
        stars: 0,
        forks: 0,
      };

      const score = scoringService.computeScore(zeroRepo);

      const wStars = 3;
      const wForks = 1;
      const wRecency = 5;

      const starScore = Math.log(1 + 0);
      const forkScore = Math.log(1 + 0);
      const recencyScore = Math.exp(0);

      const expectedScore =
        Math.round(
          (wStars * starScore + wForks * forkScore + wRecency * recencyScore) *
            100,
        ) / 100;

      expect(score).toBeCloseTo(expectedScore, 2);
    });

    it('should calculate lower score for older repositories', () => {
      const daysSinceUpdate = 365;
      const oldRepo = {
        ...baseRepository,
        pushedAt: subDays(new Date(), daysSinceUpdate),
      };

      const score = scoringService.computeScore(oldRepo);
      const recentScore = scoringService.computeScore(baseRepository);

      expect(score).toBeLessThan(recentScore);

      const wStars = 3;
      const wForks = 1;
      const wRecency = 5;
      const halfLifeDays = 365;

      const starScore = Math.log(1 + oldRepo.stars);
      const forkScore = Math.log(1 + oldRepo.forks);
      const recencyScore = Math.exp(-daysSinceUpdate / halfLifeDays);

      const expectedScore =
        Math.round(
          (wStars * starScore + wForks * forkScore + wRecency * recencyScore) *
            100,
        ) / 100;

      expect(score).toBeCloseTo(expectedScore, 1);
    });

    it('should calculate score properly with recency decay', () => {
      const today = new Date();
      const dates = [
        today,
        subDays(today, 30),
        subDays(today, 90),
        subDays(today, 180),
        subDays(today, 365),
      ];

      const scores = dates.map((date) => {
        return scoringService.computeScore({
          ...baseRepository,
          pushedAt: date,
        });
      });

      for (let i = 0; i < scores.length - 1; i++) {
        expect(scores[i]).toBeGreaterThan(scores[i + 1]);
      }
    });
  });
});
