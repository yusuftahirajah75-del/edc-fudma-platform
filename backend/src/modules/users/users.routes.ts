import { Router } from 'express';
import { UsersController } from './users.controller';
import { authenticate } from '../../middleware/auth';
import { validate } from '../../middleware/validate';
import { updateProfileSchema } from './users.schema';

export const usersRouter = Router();

usersRouter.use(authenticate);
usersRouter.put('/profile', validate({ body: updateProfileSchema }), UsersController.updateProfile);

