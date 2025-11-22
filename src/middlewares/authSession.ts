import { NextFunction, Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import { env } from '../config/env';

export type SessionUser = {
  sub: string;
  email: string;
  name: string;
  picture?: string;
};

declare global {
  namespace Express {
    interface Request {
      user?: SessionUser | null;
    }
  }
}

export function readSession(req: Request, _res: Response, next: NextFunction){
  const token = req.cookies?.[env.cookieName];
  if (!token){ req.user = null; return next(); }
  try{
    const decoded = jwt.verify(token, env.jwtSecret) as SessionUser;
    req.user = decoded;
  } catch{
    req.user = null;
  }
  next();
}
