import { Request, Response, NextFunction } from 'express';
import { UploadsService } from './uploads.service';
import { sendSuccess } from '../../utils/response';
import { BadRequestError } from '../../utils/errors';
import path from 'path';

export class UploadsController {
  static async uploadFile(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      if (!req.file) {
        throw new BadRequestError('No file provided in form-data payload.');
      }

      const accessRole = (req.body.accessRole as string) || 'PUBLIC';
      const result = await UploadsService.recordUpload(req.file, req.user!, accessRole);
      sendSuccess(res, result, 'File uploaded and validated successfully.', 201);
    } catch (error) {
      next(error);
    }
  }

  static async downloadFile(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const file = await UploadsService.getFileForDownload(req.params.storageKey, req.user);
      res.setHeader('Content-Type', file.mimeType);
      res.setHeader('Content-Disposition', `inline; filename="${file.originalName}"`);
      res.sendFile(path.resolve(file.filePath));
    } catch (error) {
      next(error);
    }
  }
}

