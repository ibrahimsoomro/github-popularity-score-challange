# GitHub Repository Scoring Backend

## Project Overview

The objective of this project is to implement a backend application for scoring repositories on GitHub.

GitHub provides a [public search endpoint](https://docs.github.com/en/rest/search/search#search-repositories) which is
used for fetching repositories. Users can configure the earliest created date and language of repositories to narrow down search results.

### Popularity Score Assignment

This application implements a scoring algorithm that assigns a popularity score to each repository based on:

- **Stars**: Number of stars the repository has received
- **Forks**: Number of times the repository has been forked
- **Recency of updates**: How recently the repository was updated

The scoring algorithm evaluates these factors to provide a comprehensive popularity metric for each repository.

## Table of Contents

- [Project Overview](#project-overview)
  - [Popularity Score Assignment](#popularity-score-assignment)
- [Design Assumptions](#design-assumptions)
- [Prerequisites](#prerequisites)
- [Getting Started](#getting-started)
  - [Common Setup](#common-setup)
  - [Option 1: Using Docker Compose (Recommended)](#option-1-using-docker-compose-recommended)
  - [Option 2: Running Locally](#option-2-running-locally)
  - [Access the Application](#access-the-application)
- [Environment Variables](#environment-variables)
- [API Endpoints](#api-endpoints)
  - [Repositories Popularity](#repositories-popularity)
- [Development](#development)
  - [Available Scripts](#available-scripts)
  - [Project Structure](#project-structure)
- [Testing](#testing)
  - [Test Coverage](#test-coverage)
- [Architecture & Best Practices](#architecture--best-practices)
  - [Scoring Algorithm](#scoring-algorithm)
  - [Clean Code](#clean-code)
  - [Scalability](#scalability)
  - [Performance](#performance)
  - [Documentation](#documentation)
- [Engineering Notes & AI Assistance](#engineering-notes--ai-assistance)
- [What Can Be Improved](#what-can-be-improved)

## Design Assumptions

This implementation is based on the following assumptions from the challenge requirements:

1. **Stateless On-Demand Scoring**: Each request is independent with no persistent storage of repository data. Fetch and score operations happen on-demand per request.

2. **GitHub API Data Sufficiency**: Scoring relies solely on data available from GitHub's Search API response (stars, forks, `pushed_at` timestamp) without requiring historical data or external enrichment.

3. **Recency Definition**: "Recency of updates" is interpreted as GitHub's `pushed_at` field, not requiring deeper commit history analysis.

4. **Search Volume**: Queries operate within GitHub API's pagination constraints (max 100 items per page). The system is designed for manageable dataset sizes.

5. **Filters**: The two primary filters are `language` and `earliestCreatedAt` (earliest creation date) as specified in the challenge.

6. **Rate Limit Mitigation**: GitHub API rate limits (10 req/min unauthenticated, 30 req/min authenticated) are addressed through Redis caching and optional GitHub token authentication.

7. **Synchronous Processing**: Scoring happens synchronously in the request lifecycle without background jobs or async processing queues.

8. **Implementation-Defined Scoring Formula**: The specific scoring weights and formula are left to implementation discretion, designed to be deterministic, explainable, and tunable.

## Prerequisites

Before you begin, ensure you have the following installed:

- **Node.js**: Version 22.x or higher ([Download](https://nodejs.org/))
- **Yarn**: Latest version ([Installation guide](https://yarnpkg.com/getting-started/install))
- **Docker** (for Docker setup): Version 20.x or higher ([Download](https://www.docker.com/get-started))
- **Docker Compose**: Version 2.x or higher (usually bundled with Docker Desktop)
- **Redis**: Version 6.x or higher (Use the one from docker-compose.yml)
- **GitHub Personal Access Token (Optional)**: For increasing API rate limits ([Generate token](https://github.com/settings/tokens))

## Getting Started

### Common Setup

1. **Clone the repository**:

   ```bash
   git clone <repository-url>
   cd backend-challange
   ```

2. **Create environment file**:

   ```bash
   cp .env.example .env
   ```

   Edit the `.env` file and configure your environment variables (see [Environment Variables](#environment-variables)
   section below).

### Option 1: Using Docker Compose (Recommended)

This is the easiest way to get started. Docker Compose will set up the application and Redis automatically.

1. **Start the application**:

   ```bash
   docker-compose up [--build][-d]
   ```

2. **Stop the application**:
   ```bash
   docker-compose down
   ```

### Option 2: Running Locally

For development or if you prefer to run the application directly on your machine.

1. **Install dependencies**:

   ```bash
   yarn install
   ```

2. **Ensure Redis is running**:

   Start Redis on your local machine using Docker:

   ```bash
   docker-compose up -d redis
   ```

4. **Start the application**:

   For development with hot-reload:

   ```bash
   yarn serve
   ```

   For production:

   ```bash
   node -r module-alias/register dist/index.js
   ```

### Access the Application:

- API Base URL: `http://localhost:50052/api/v1`
- Swagger Documentation: `http://localhost:50052/api/v1/docs`
- Health Check: `http://localhost:50052/health`
- Readiness Check: `http://localhost:50052/readiness`

## Environment Variables

Create your `.env` from `.env.example`. Each variable in `.env.example` includes inline comments with its description. Copy the file and adjust values as needed for your environment.

## API Endpoints

### Repositories Popularity

Search and score GitHub repositories based on various criteria.

**Endpoint**: `GET /api/v1/repositories/popularity`

**Query Parameters**:

- `language` (optional): Programming language filter
- `earliestCreatedAt` (optional): Creation date filter (e.g., `2020-01-01`)
- `page` (required): Page number for pagination (default: 1)
- `size` (required): Results per page (default: 10, max: 100)
- `forceCacheRefresh` (optional): Force cache refresh (default: false)

**Example Request**:

```bash
curl "http://localhost:50052/api/v1/repositories/popularity?language=javascript&earliestCreatedAt=2020-01-01&page=1&size=10"
```

## Development

### Available Scripts

- `yarn build` - Compile TypeScript to JavaScript
- `yarn serve` - Start development server with hot-reload
- `yarn test` - Run tests
- `yarn lint` - Run ESLint
- `yarn lint:fix` - Fix ESLint errors automatically

### Project Structure

This project follows **Clean Architecture** principles with clear separation between API, Application (business logic), Infrastructure (external services), and Shared layers.

```
backend-challange/
├── src/
│   ├── api/                    # API layer
│   │   └── http/              # HTTP server and routes
│   │       ├── docs/          # OpenAPI/Swagger documentation
│   │       └── repository/    # Repository endpoints
│   ├── application/           # Application business logic
│   │   ├── entities/          # Domain entities
│   │   ├── services/          # Business services
│   │   └── useCases/          # Use case implementations
│   ├── infrastructure/        # External services and infrastructure
│   │   ├── cache/            # Redis cache implementation
│   │   ├── github/           # GitHub API client
│   │   └── http/             # HTTP utilities
│   └── shared/               # Shared utilities and types
│       ├── errors/           # Custom error classes
│       ├── types/            # TypeScript types
│       ├── useCases/         # Use case interfaces
│       └── utils/            # Utility functions
├── dist/                     # Compiled JavaScript (generated)
├── coverage/                 # Test coverage reports (generated)
├── docker-compose.yml        # Docker Compose configuration
├── Dockerfile               # Docker image configuration
├── package.json             # Node.js dependencies and scripts
└── tsconfig.json            # TypeScript configuration
```

## Testing

The test suite covers multiple layers of the application:

- **Unit Tests**: Testing individual services and business logic components in isolation
  - GitHub API service with mocked external dependencies
  - Scoring algorithm validation and calculations
  - Use case implementations with dependency injection

- **Integration Tests**: Testing the complete API endpoints with all layers working together
  - HTTP request/response handling
  - End-to-end data flow validation
  - Error handling and edge cases

### Test Coverage

The project maintains high test coverage with Unit tests and API Integration test for all the critical components:

| Metric         | Coverage | Details |
| -------------- | -------- | ------- |
| **Statements** | 93.76%   | 737/786 |
| **Branches**   | 84.88%   | 73/86   |
| **Functions**  | 75.86%   | 22/29   |
| **Lines**      | 93.76%   | 737/786 |

## Architecture & Best Practices

### Scoring Algorithm

I've designed the scoring to balance popularity metrics while preventing outlier dominance. Stars and forks use logarithmic scaling `log(1 + count)` so repositories with 100k+ stars don't completely dominate rankings - a repo with 100k stars doesn't get 10,000x the score of one with 10 stars. Recency uses exponential decay `exp(-daysSinceUpdate / 365)` with a 365-day half-life, meaning repositories lose ~37% of their recency score after a year without updates. This provides smooth degradation rather than a binary old/new classification.

**Weights**: Stars: 3, Forks: 1, Recency: 5. I've weighted recency highest since actively maintained projects are typically more valuable to users. The final calculation is `Math.round((3 * starScore + 1 * forkScore + 5 * recencyScore) * 100) / 100`, producing deterministic scores typically ranging from 0-15. The weights are configurable in `ScoringService` for tuning based on specific use cases.

### Clean Code

- **TypeScript Strict Mode** enabled in `tsconfig.base.json` ensuring full type safety at compile time
- **Dependency Injection** via constructor injection (e.g., `SearchAndScoreRepositoriesUseCase` receives `IGitHubService` and `IScoringService` interfaces)
- **SOLID Principles**: Dependency Inversion through interfaces, Single Responsibility per class (Controller → UseCase → Service layers)
- **Path Aliases** (`@api`, `@application`, `@infrastructure`, `@shared`) and automated linting (ESLint)

### Scalability

- **Clean Architecture** with stateless design enables horizontal scaling across multiple instances
- **Redis Caching** with configurable TTL reduces external API load
- **Docker-ready** for ECS/EKS orchestration with pagination support and reusable use case patterns

### Performance

- **Redis caching** (300s TTL) delivers dramatic performance improvements:
  - Without cache: ~2.5-3 seconds (GitHub API + scoring)
  - With cache: ~35-50ms (**~60-85x faster**)
- **Request validation** at API layer to fail fast with optimized scoring algorithm
- **Health endpoints** (`/health`, `/readiness`) for load balancer integration

### Documentation

- **Swagger/OpenAPI UI** at `/api/v1/docs` with auto-generated schemas
- **TypeScript interfaces** provide compile-time documentation and IDE autocomplete
- **Comprehensive README** with Docker setup, environment configuration, and test examples

## Engineering Notes & AI Assistance

- **Structure and time allocation**: I reused my personal Clean Architecture skeleton (API/Application/Infrastructure/Shared) along with the `Dockerfile` to accelerate bootstrapping. This kept structure time minimal and allowed me to focus on the use cases, input validation, cache-key strategy, GitHub client integration, and end-to-end testing.
- **AI usage**:
  - Assisted with writing and refining tests.
  - Helped organize this `README` and surface inconsistencies or missing coverage.
  - Acted as a reviewer to validate completeness against the requirements.
- **Human-authored components**: Core architecture decisions, scoring algorithm, caching strategy, error handling, and OpenAPI definitions were implemented manually for this challenge.

## What Can Be Improved

As this is a technical demonstration, there are several areas where the application could be enhanced for production use:

**Scalability**: To handle increased load, the application could be deployed in a Containerized environment like ECS/EKS would be ideal for orchestrating multiple service instances with automatic failover and horizontal autoscaling. Additionally, implementing rate limiting would prevent abuse and ensure fair resource distribution.

**Performance**: The current caching strategy is parameter-based (each unique query combination gets its own cache entry), but this could be optimized to cache broader datasets instead. For example, caching all TypeScript repositories and then filtering by creation date from the cached dataset would be more efficient than separate cache entries for each date range. This dataset-based caching approach would improve cache hit rates and reduce redundant GitHub API calls. Additionally, implementing cache warming for popular queries, adaptive TTL based on usage patterns, and a circuit breaker pattern for GitHub API calls would improve resilience during API outages or rate limiting scenarios.

**Observability**: For production deployment, the application can be integrated with monitoring, reporting and observability tools like DataDog, Kibana, Sentry to ensure visibility into system health and performance.

I've developed this application with the assumption that it would be deployed behind a process manager like PM2 (for traditional deployments) or as a containerized service ECS or EKS. The stateless design ensures the application can be easily scaled horizontally.

In the end, I would love to know if you have any questions or need clarification on any architectural decisions. Looking forward to your feedback!

