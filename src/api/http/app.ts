import bodyParser from 'body-parser';
import express, { Application, ErrorRequestHandler } from 'express';
import { errorHandler } from '@infrastructure/http/ErrorHandler';
import { state } from '@shared/utils/watchShutdown';
import { repositoryRouter } from './repository';
import swaggerUi from 'swagger-ui-express';
import * as OpenApiValidator from 'express-openapi-validator';
import { apiSpec } from './docs/openapi';

function stripId(obj: any): any {
  if (Array.isArray(obj)) {
    return obj.map(stripId);
  } else if (obj && typeof obj === 'object') {
    const result: any = {};
    for (const key in obj) {
      if (key !== '$id') {
        result[key] = stripId(obj[key]);
      }
    }
    return result;
  }
  return obj;
}

const BASE_ROUTE = '/api/v1';

export class App {
  private app: Application;

  constructor() {
    this.app = express();

    this.app.use(bodyParser.json());
    this.app.use(express.urlencoded({ extended: true }));
  }

  public initialize(): Application {
    const cleanedApiSpec = stripId(apiSpec);

    this.app.use(
      `${BASE_ROUTE}/docs`,
      swaggerUi.serve,
      swaggerUi.setup(cleanedApiSpec),
    );

    this.app.use(
      OpenApiValidator.middleware({
        apiSpec: cleanedApiSpec,
        validateRequests: true,
        validateResponses: true,
      }),
    );

    const apiRouter = express.Router();

    apiRouter.use('/repositories', repositoryRouter);

    this.app.use(BASE_ROUTE, apiRouter);

    this.app.get('/health', (_, res) => res.status(200).send('OK'));
    this.app.get('/readiness', (_, res) => {
      if (state.isShutdown) {
        res.status(500).send('shutting down');
      } else {
        res.status(200).send('OK');
      }
    });

    const errorMiddleware: ErrorRequestHandler = (err, _, res, __) => {
      errorHandler(err, res);
    };

    this.app.use(errorMiddleware);

    return this.app;
  }
}

const appInstance = new App();
export const app = appInstance.initialize();
