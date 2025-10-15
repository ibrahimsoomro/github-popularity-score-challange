export type IRepositoryEntity = {
  id: number;
  name: string;
  fullName: string;
  description?: string;
  url: string;
  stars: number;
  forks: number;
  language?: string;
  pushedAt: Date;
  updatedAt: Date;
  createdAt: Date;
};

export type IScoredRepository = IRepositoryEntity & {
  score: number;
};
