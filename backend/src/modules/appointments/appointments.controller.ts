import { Request, Response, NextFunction } from 'express';
import { AppointmentsService } from './appointments.service';
import { sendSuccess } from '../../utils/response';

export class AppointmentsController {
  static async create(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const result = await AppointmentsService.createAppointment(req.user!, req.body);
      sendSuccess(res, result, 'Appointment scheduled successfully.', 201);
    } catch (error) {
      next(error);
    }
  }

  static async getAll(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const unitId = req.query.unitId as string | undefined;
      const status = req.query.status as any;
      const list = await AppointmentsService.getAppointments(req.user!, unitId, status);
      sendSuccess(res, list, 'Appointments retrieved successfully.');
    } catch (error) {
      next(error);
    }
  }

  static async updateStatus(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const result = await AppointmentsService.updateAppointmentStatus(req.params.id, req.user!, req.body);
      sendSuccess(res, result, 'Appointment status updated successfully.');
    } catch (error) {
      next(error);
    }
  }
}

