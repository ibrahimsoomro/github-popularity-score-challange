export type ISearchRepositoriesParams = {
  earliestCreatedAt?: string;
  language?: string;
  page: number;
  size: number;
  forceCacheRefresh?: boolean;
};

export type IGitHubService = {
  searchRepositories: (params: ISearchRepositoriesParams) => Promise<any>;
};
