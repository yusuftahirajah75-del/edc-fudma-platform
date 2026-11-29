import { Request, Response, NextFunction } from 'express';
import { UsersService } from './users.service';
import { sendSuccess } from '../../utils/response';

export class UsersController {
  static async updateProfile(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const updated = await UsersService.updateProfile(req.user!.id, req.body);
      sendSuccess(res, updated, 'User profile updated successfully.');
    } catch (error) {
      next(error);
    }
  }
}

