import { Request, Response, NextFunction } from 'express';
import { AdminService } from './admin.service';
import { sendSuccess } from '../../utils/response';

export class AdminController {
  static async getUsers(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const role = req.query.role as any;
      const search = req.query.search as string | undefined;
      const page = req.query.page ? Number(req.query.page) : undefined;
      const limit = req.query.limit ? Number(req.query.limit) : undefined;
      const result = await AdminService.getUsers({ role, search, page, limit });
      sendSuccess(res, result.users, 'Users retrieved successfully.', 200, result.meta);
    } catch (error) {
      next(error);
    }
  }

  static async updateUserRole(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const updated = await AdminService.updateUserRole(req.params.id, req.body.role, req.user!.id);
      sendSuccess(res, updated, 'User role updated successfully.');
    } catch (error) {
      next(error);
    }
  }

  static async provisionStaff(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const profile = await AdminService.provisionStaff(req.body, req.user!.id);
      sendSuccess(res, profile, 'Staff profile provisioned successfully.', 201);
    } catch (error) {
      next(error);
    }
  }

  static async updateStaffUnitAssignments(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const updated = await AdminService.updateStaffUnitAssignments(req.params.id, req.body, req.user!.id);
      sendSuccess(res, updated, 'Staff unit assignments updated.');
    } catch (error) {
      next(error);
    }
  }

  static async getAuditLogs(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const action = req.query.action as string | undefined;
      const entityType = req.query.entityType as string | undefined;
      const page = req.query.page ? Number(req.query.page) : undefined;
      const limit = req.query.limit ? Number(req.query.limit) : undefined;
      const result = await AdminService.getAuditLogs({ action, entityType, page, limit });
      sendSuccess(res, result.logs, 'Audit logs retrieved.', 200, result.meta);
    } catch (error) {
      next(error);
    }
  }

  static async getSettings(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const settings = await AdminService.getSystemSettings();
      sendSuccess(res, settings, 'System settings retrieved.');
    } catch (error) {
      next(error);
    }
  }

  static async updateSetting(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const setting = await AdminService.updateSystemSetting(req.body);
      sendSuccess(res, setting, 'System setting updated.');
    } catch (error) {
      next(error);
    }
  }
}

