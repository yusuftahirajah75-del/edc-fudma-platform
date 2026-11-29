import path from 'path';
import fs from 'fs';
import { prisma } from '../../config/prisma';
import { NotFoundError, ForbiddenError } from '../../utils/errors';
import { AuthenticatedUser } from '../../middleware/auth';
import { UserRole } from '@prisma/client';

const MAX_DB_BACKUP_BYTES = 2 * 1024 * 1024; // 2MB persistent DB backup for Render Free ephemeral disk

export class UploadsService {
  static async recordUpload(
    file: Express.Multer.File,
    user: AuthenticatedUser,
    accessRole = 'PUBLIC'
  ) {
    const storageKey = path.basename(file.filename);
    const externalBaseUrl = process.env.EXTERNAL_STORAGE_BASE_URL;

    const record = await prisma.uploadedFile.create({
      data: {
        originalName: file.originalname,
        storageKey,
        mimeType: file.mimetype,
        fileSize: file.size,
        uploadedById: user.id,
        accessRole,
        filePath: externalBaseUrl ? `${externalBaseUrl.replace(/\/$/, '')}/${storageKey}` : file.path
      }
    });

    // Store resilient base64 backup in audit details for small files so Render Free ephemeral restarts do not lose customer uploads
    let base64Backup: string | undefined;
    try {
      if (file.size <= MAX_DB_BACKUP_BYTES && fs.existsSync(file.path)) {
        base64Backup = fs.readFileSync(file.path).toString('base64');
      }
    } catch {
      base64Backup = undefined;
    }

    // Record upload audit log
    await prisma.auditLog.create({
      data: {
        userId: user.id,
        action: 'FILE_UPLOADED',
        entityType: 'UploadedFile',
        entityId: record.id,
        details: {
          originalName: file.originalname,
          sizeBytes: file.size,
          mimeType: file.mimetype,
          accessRole,
          ...(base64Backup ? { base64Backup } : {})
        }
      }
    });

    return {
      id: record.id,
      storageKey: record.storageKey,
      originalName: record.originalName,
      fileSize: record.fileSize,
      mimeType: record.mimeType,
      url: externalBaseUrl
        ? `${externalBaseUrl.replace(/\/$/, '')}/${record.storageKey}`
        : `/api/v1/uploads/${record.storageKey}`
    };
  }

  static async getFileForDownload(storageKey: string, user?: AuthenticatedUser) {
    const fileRecord = await prisma.uploadedFile.findUnique({
      where: { storageKey }
    });

    if (!fileRecord) {
      throw new NotFoundError('Requested file not found on server storage.');
    }

    // Access control check
    if (fileRecord.accessRole === 'RESTRICTED_STAFF') {
      if (!user || user.role === UserRole.CUSTOMER) {
        throw new ForbiddenError('Access forbidden: Restricted staff document.');
      }
    } else if (fileRecord.accessRole === 'AUTHENTICATED') {
      if (!user) {
        throw new ForbiddenError('Authentication required to access this file.');
      }
    }

    // Self-heal if Render ephemeral filesystem lost the file on container restart
    if (!fs.existsSync(fileRecord.filePath)) {
      const auditBackup = await prisma.auditLog.findFirst({
        where: {
          entityType: 'UploadedFile',
          entityId: fileRecord.id,
          action: 'FILE_UPLOADED'
        },
        orderBy: { createdAt: 'desc' }
      });

      const details = auditBackup?.details as { base64Backup?: string } | null;
      if (details?.base64Backup) {
        const dir = path.dirname(fileRecord.filePath);
        if (!fs.existsSync(dir)) {
          fs.mkdirSync(dir, { recursive: true });
        }
        fs.writeFileSync(fileRecord.filePath, Buffer.from(details.base64Backup, 'base64'));
      } else {
        throw new NotFoundError('Requested file not found on server storage.');
      }
    }

    return {
      filePath: fileRecord.filePath,
      mimeType: fileRecord.mimeType,
      originalName: fileRecord.originalName
    };
  }
}
