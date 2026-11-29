import { Router } from 'express';
import { AuthController } from './auth.controller';
import { validate } from '../../middleware/validate';
import { authenticate } from '../../middleware/auth';
import { authLimiter } from '../../middleware/rateLimiter';
import {
  registerSchema,
  loginSchema,
  changePasswordSchema,
  requestPasswordResetSchema,
  resetPasswordSchema
} from './auth.schema';

export const authRouter = Router();

authRouter.post('/register', authLimiter, validate({ body: registerSchema }), AuthController.register);
authRouter.post('/login', authLimiter, validate({ body: loginSchema }), AuthController.login);
authRouter.post('/logout', AuthController.logout);
authRouter.get('/me', authenticate, AuthController.getMe);
authRouter.post('/change-password', authenticate, validate({ body: changePasswordSchema }), AuthController.changePassword);
authRouter.post('/request-password-reset', authLimiter, validate({ body: requestPasswordResetSchema }), AuthController.requestPasswordReset);
authRouter.post('/reset-password', authLimiter, validate({ body: resetPasswordSchema }), AuthController.resetPassword);

