import { Router } from 'express';
import { UploadsController } from './uploads.controller';
import { authenticate } from '../../middleware/auth';
import { upload } from '../../middleware/upload';

export const uploadsRouter = Router();

// Upload requires authentication
uploadsRouter.post('/', authenticate, upload.single('file'), UploadsController.uploadFile);

// Download / stream file (checks access controls inside service)
uploadsRouter.get('/:storageKey', UploadsController.downloadFile);

