import { Storage } from '@google-cloud/storage';
import { IStorageProvider, UploadedFileResult } from './IStorageProvider';
import { logger } from '../../utils/logger';

/**
 * GCSStorageProvider — Production-grade storage via Google Cloud Storage.
 * Configured via environment variables:
 *   GCS_BUCKET, GCS_PROJECT_ID
 *   GOOGLE_APPLICATION_CREDENTIALS (for service account key file path)
 *   OR use Workload Identity on GKE — no credentials file needed.
 */
export class GCSStorageProvider implements IStorageProvider {
  private storage: Storage;
  private bucket: string;

  constructor() {
    this.bucket = process.env.GCS_BUCKET || '';

    if (!this.bucket) {
      throw new Error('[GCSStorageProvider] GCS_BUCKET environment variable is required.');
    }

    this.storage = new Storage({
      projectId: process.env.GCS_PROJECT_ID,
      // keyFilename is optional — falls back to Application Default Credentials
      ...(process.env.GOOGLE_APPLICATION_CREDENTIALS
        ? { keyFilename: process.env.GOOGLE_APPLICATION_CREDENTIALS }
        : {}),
    });

    logger.info(`[GCSStorageProvider] Initialized. Bucket: ${this.bucket}`);
  }

  public async uploadFile(file: Express.Multer.File, subfolder: string = ''): Promise<UploadedFileResult> {
    const safeFilename = `${Date.now()}-${file.originalname.replace(/[^a-zA-Z0-9._-]/g, '_')}`;
    const objectName = subfolder ? `${subfolder}/${safeFilename}` : safeFilename;

    const bucket = this.storage.bucket(this.bucket);
    const blob = bucket.file(objectName);

    await blob.save(file.buffer, {
      metadata: { contentType: file.mimetype },
      resumable: false, // Resumable uploads are for large files (>5MB); keep simple for assessments
    });

    const url = `https://storage.googleapis.com/${this.bucket}/${objectName}`;
    logger.info(`[GCSStorageProvider] Uploaded file: ${objectName}`);

    return {
      filename: objectName,
      path: objectName,
      url,
      sizeBytes: file.size,
      mimeType: file.mimetype,
    };
  }

  public getFileUrl(filename: string): string {
    return `https://storage.googleapis.com/${this.bucket}/${filename}`;
  }

  public async getSignedUrl(filename: string, expiresInSeconds: number = 3600): Promise<string> {
    const [signedUrl] = await this.storage
      .bucket(this.bucket)
      .file(filename)
      .getSignedUrl({
        version: 'v4',
        action: 'read',
        expires: Date.now() + expiresInSeconds * 1000,
      });
    return signedUrl;
  }

  public async deleteFile(filename: string): Promise<boolean> {
    try {
      await this.storage.bucket(this.bucket).file(filename).delete();
      logger.info(`[GCSStorageProvider] Deleted file: ${filename}`);
      return true;
    } catch (err: any) {
      logger.error(`[GCSStorageProvider] Failed to delete file ${filename}: ${err.message}`);
      return false;
    }
  }
}
