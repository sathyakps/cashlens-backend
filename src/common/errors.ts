import { NextFunction, Request, Response } from 'express';

export class ApiError extends Error {
  status: number;
  details?: any;
  constructor(status: number, message: string, details?: any){
    super(message);
    this.status = status;
    this.details = details;
  }
}

export function notFound(_req: Request, _res: Response, next: NextFunction){
  next(new ApiError(404, 'Not Found'));
}

export function errorHandler(err: any, _req: Request, res: Response, _next: NextFunction){
  const status = err.status || 500;
  const payload = {
    error: err.message || 'Internal Server Error'
  };
  if (process.env.NODE_ENV !== 'production' && err.details){
    (payload as any).details = err.details;
  }
  res.status(status).json(payload);
}
