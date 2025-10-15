import { Octokit } from 'octokit';
import { throttling } from '@octokit/plugin-throttling';

const ThrottledOctokit = Octokit.plugin(throttling);

export const githubClient = new ThrottledOctokit({
  auth: process.env.GITHUB_TOKEN ?? undefined,
  baseUrl: process.env.GITHUB_BASE_URL ?? 'https://api.github.com',
  userAgent: 'backend-challange/1.0',
  request: { timeout: Number(process.env.GITHUB_REQUEST_TIMEOUT_MS ?? 10000) },
  throttle: {
    onRateLimit: (retryAfter: number, options: any) => {
      console.warn(
        `Request quota exhausted for request ${options.method} ${options.url}. Retrying after ${retryAfter} seconds.`,
      );
      return true;
    },
    onSecondaryRateLimit: (retryAfter: number, options: any) => {
      console.warn(
        `Secondary rate limit detected for request ${options.method} ${options.url}. Retrying after ${retryAfter} seconds.`,
      );
      return true;
    },
  },
});
