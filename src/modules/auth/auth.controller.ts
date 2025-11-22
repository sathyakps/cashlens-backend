import { Request, Response } from 'express';
import { asyncHandler } from '../../common/http';
import { env } from '../../config/env';
import { loginInit, loginCallback } from './auth.service';

export const init = asyncHandler(async (_req: Request, res: Response) => {
  const { url } = loginInit();
  res.json({ url });
});

export const callback = asyncHandler(async (req: Request, res: Response) => {
  const code = String(req.query.code || '');
  if (!code) return res.status(400).send('Missing code');

  const { session } = await loginCallback(code);

  res.cookie(env.cookieName, session, {
    httpOnly: true,
    sameSite: 'lax',
    secure: env.cookieSecure,
    maxAge: 7 * 24 * 3600 * 1000
  });

  res.redirect(env.clientUrl);
});

export const me = asyncHandler(async (req: Request, res: Response) => {
  if (!req.user) return res.status(401).json({ user: null });
  res.json({ user: req.user });
});

export const signout = asyncHandler(async (_req: Request, res: Response) => {
  res.clearCookie(env.cookieName, { httpOnly: true, sameSite: 'lax', secure: env.cookieSecure });
  res.status(204).end();
});
