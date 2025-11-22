import jwt from 'jsonwebtoken';
import { env } from '../../config/env';
import { googleService } from '../google/google.service';
import { userRepo } from '../users/user.repo';

export function signSession(user: { sub: string; email: string; name: string; picture?: string }) {
  return jwt.sign(user, env.jwtSecret, { expiresIn: '7d' });
}

export const loginInit = () => {
  const scopes = [
    'openid',
    'email',
    'profile',
    // Needed for your “create folder + config in their Drive/Sheets” flow:
    'https://www.googleapis.com/auth/drive.file',
    'https://www.googleapis.com/auth/spreadsheets'
  ];

  const url = googleService.buildAuthUrl(scopes, true);
  return { url };
};

export const loginCallback = async (code: string) => {
  const { tokens, payload } = await googleService.exchangeCode(code);
  if (!payload?.sub || !payload?.email) {
    throw new Error('Invalid Google id_token payload');
  }

  const existing = userRepo.findBySub(payload.sub);

  const user = userRepo.upsert({
    sub: payload.sub,
    email: payload.email,
    name: payload.name || existing?.name || 'User',
    picture: payload.picture || existing?.picture,
    // Important: keep the refresh_token (only comes the first time usually)
    refresh_token: tokens.refresh_token || existing?.refresh_token
  });

  const session = signSession({
    sub: user.sub,
    email: user.email,
    name: user.name,
    picture: user.picture
  });

  return { session, user };
};

export const logout = () => true;
