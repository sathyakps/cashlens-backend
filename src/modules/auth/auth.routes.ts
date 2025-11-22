import { Router } from 'express';
import * as ctrl from './auth.controller';

export const authRouter = Router();

authRouter.get('/google/init', ctrl.init);
authRouter.get('/google/callback', ctrl.callback);
authRouter.get('/me', ctrl.me);
authRouter.post('/logout', ctrl.signout);
