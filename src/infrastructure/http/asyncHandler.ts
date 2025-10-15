import { NextFunction, Request, Response } from 'express';
import { IResponse } from '@shared/types/IResponse';

type AsyncFunction<T> = (req: {
  req: Request;
  res: Response;
}) => Promise<IResponse<T>>;

export const asyncHandler = <T>(fn: AsyncFunction<T>) => {
  return (req: Request, res: Response, next: NextFunction): void => {
    Promise.resolve(fn({ req, res }))
      .then((response: IResponse<T>) => {
        res.status(response.statusCode || 200);
        if (response.statusCode === 204) {
          res.send();
        } else {
          res.json({
            ...response,
          });
        }
      })
      .catch(next);
  };
};
