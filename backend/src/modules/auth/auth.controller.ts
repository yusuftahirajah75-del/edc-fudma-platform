import { Request, Response, NextFunction } from 'express';
import { AuthService } from './auth.service';
import { sendSuccess } from '../../utils/response';
import { env } from '../../config/env';

const COOKIE_OPTIONS = {
  httpOnly: true,
  secure: env.NODE_ENV === 'production',
  sameSite: (env.NODE_ENV === 'production' ? 'none' : 'lax') as 'none' | 'lax',
  maxAge: 7 * 24 * 60 * 60 * 1000 // 7 days
};

export class AuthController {
  static async register(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const result = await AuthService.registerCustomer(req.body);

      res.cookie('access_token', result.accessToken, COOKIE_OPTIONS);
      res.cookie('refresh_token', result.refreshToken, COOKIE_OPTIONS);

      sendSuccess(
        res,
        {
          user: result.user,
          accessToken: result.accessToken
        },
        'Registration successful. Welcome to EDC FUDMA!',
        201
      );
    } catch (error) {
      next(error);
    }
  }

  static async login(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const result = await AuthService.login(req.body);

      res.cookie('access_token', result.accessToken, COOKIE_OPTIONS);
      res.cookie('refresh_token', result.refreshToken, COOKIE_OPTIONS);

      sendSuccess(
        res,
        {
          user: result.user,
          accessToken: result.accessToken
        },
        'Login successful. Our skills, your solutions.'
      );
    } catch (error) {
      next(error);
    }
  }

  static async logout(req: Request, res: Response): Promise<void> {
    res.clearCookie('access_token');
    res.clearCookie('refresh_token');
    sendSuccess(res, null, 'Logged out successfully.');
  }

  static async getMe(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const user = await AuthService.getMe(req.user!.id);
      sendSuccess(res, user, 'Profile retrieved successfully.');
    } catch (error) {
      next(error);
    }
  }

  static async changePassword(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const result = await AuthService.changePassword(req.user!.id, req.body);
      sendSuccess(res, null, result.message);
    } catch (error) {
      next(error);
    }
  }

  static async requestPasswordReset(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const result = await AuthService.requestPasswordReset(req.body.email);
      sendSuccess(res, result, result.message);
    } catch (error) {
      next(error);
    }
  }

  static async resetPassword(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const result = await AuthService.resetPassword(req.body);
      sendSuccess(res, null, result.message);
    } catch (error) {
      next(error);
    }
  }
}

