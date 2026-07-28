import {
  S3Client,
  PutObjectCommand,
  DeleteObjectCommand,
  GetObjectCommand,
} from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import { IStorageProvider, UploadedFileResult } from './IStorageProvider';
import { logger } from '../../utils/logger';

/**
 * S3StorageProvider — Production-grade storage via AWS S3.
 * Configured via environment variables:
 *   AWS_REGION, AWS_ACCESS_KEY_ID, AWS_SECRET_ACCESS_KEY, AWS_S3_BUCKET
 */
export class S3StorageProvider implements IStorageProvider {
  private client: S3Client;
  private bucket: string;
  private region: string;

  constructor() {
    this.region = process.env.AWS_REGION || 'us-east-1';
    this.bucket = process.env.AWS_S3_BUCKET || '';

    if (!this.bucket) {
      throw new Error('[S3StorageProvider] AWS_S3_BUCKET environment variable is required.');
    }

    this.client = new S3Client({
      region: this.region,
      credentials: process.env.AWS_ACCESS_KEY_ID
        ? {
            accessKeyId: process.env.AWS_ACCESS_KEY_ID,
            secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY || '',
          }
        : undefined, // Falls back to IAM role / instance profile in EC2/ECS
    });

    logger.info(`[S3StorageProvider] Initialized. Bucket: ${this.bucket}, Region: ${this.region}`);
  }

  public async uploadFile(file: Express.Multer.File, subfolder: string = ''): Promise<UploadedFileResult> {
    const safeFilename = `${Date.now()}-${file.originalname.replace(/[^a-zA-Z0-9._-]/g, '_')}`;
    const key = subfolder ? `${subfolder}/${safeFilename}` : safeFilename;

    const command = new PutObjectCommand({
      Bucket: this.bucket,
      Key: key,
      Body: file.buffer,
      ContentType: file.mimetype,
      ContentLength: file.size,
      // No public ACL — access controlled via pre-signed URLs
    });

    await this.client.send(command);

    const url = `https://${this.bucket}.s3.${this.region}.amazonaws.com/${key}`;

    logger.info(`[S3StorageProvider] Uploaded file: ${key}`);

    return {
      filename: key,
      path: key,
      url,
      sizeBytes: file.size,
      mimeType: file.mimetype,
    };
  }

  public getFileUrl(filename: string): string {
    return `https://${this.bucket}.s3.${this.region}.amazonaws.com/${filename}`;
  }

  public async getSignedUrl(filename: string, expiresInSeconds: number = 3600): Promise<string> {
    const command = new GetObjectCommand({
      Bucket: this.bucket,
      Key: filename,
    });
    return getSignedUrl(this.client, command, { expiresIn: expiresInSeconds });
  }

  public async deleteFile(filename: string): Promise<boolean> {
    try {
      const command = new DeleteObjectCommand({
        Bucket: this.bucket,
        Key: filename,
      });
      await this.client.send(command);
      logger.info(`[S3StorageProvider] Deleted file: ${filename}`);
      return true;
    } catch (err: any) {
      logger.error(`[S3StorageProvider] Failed to delete file ${filename}: ${err.message}`);
      return false;
    }
  }
}
