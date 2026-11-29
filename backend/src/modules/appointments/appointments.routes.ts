import { Router } from 'express';
import { AppointmentsController } from './appointments.controller';
import { authenticate } from '../../middleware/auth';
import { validate } from '../../middleware/validate';
import { createAppointmentSchema, updateAppointmentStatusSchema } from './appointments.schema';

export const appointmentsRouter = Router();

appointmentsRouter.use(authenticate);

appointmentsRouter.post('/', validate({ body: createAppointmentSchema }), AppointmentsController.create);
appointmentsRouter.get('/', AppointmentsController.getAll);
appointmentsRouter.put('/:id/status', validate({ body: updateAppointmentStatusSchema }), AppointmentsController.updateStatus);

