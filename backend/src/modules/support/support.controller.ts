import { Request, Response, NextFunction } from 'express';
import { SupportService } from './support.service';
import { sendSuccess } from '../../utils/response';

export class SupportController {
  static async create(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const ticket = await SupportService.createTicket(req.user!, req.body);
      sendSuccess(res, ticket, 'Support ticket submitted successfully.', 201);
    } catch (error) {
      next(error);
    }
  }

  static async getAll(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const status = req.query.status as any;
      const tickets = await SupportService.getTickets(req.user!, status);
      sendSuccess(res, tickets, 'Support tickets retrieved successfully.');
    } catch (error) {
      next(error);
    }
  }

  static async getById(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const ticket = await SupportService.getTicketById(req.params.id, req.user!);
      sendSuccess(res, ticket, 'Support ticket details retrieved.');
    } catch (error) {
      next(error);
    }
  }

  static async addMessage(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const message = await SupportService.addMessage(req.params.id, req.user!, req.body);
      sendSuccess(res, message, 'Message added successfully.', 201);
    } catch (error) {
      next(error);
    }
  }

  static async updateStatus(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const updated = await SupportService.updateStatus(req.params.id, req.body);
      sendSuccess(res, updated, 'Support ticket status updated.');
    } catch (error) {
      next(error);
    }
  }
}

