import fs from 'fs';
import path from 'path';
import { IStorageProvider, UploadedFileResult } from './IStorageProvider';

/**
 * LocalStorageProvider — FOR DEVELOPMENT ONLY.
 * Writes files to the local filesystem under process.cwd()/uploads/.
 * Will be rejected by CloudStorageFactory in production environments.
 */
export class LocalStorageProvider implements IStorageProvider {
  private uploadsDir: string;

  constructor() {
    this.uploadsDir = path.join(process.cwd(), 'uploads');
    if (!fs.existsSync(this.uploadsDir)) {
      fs.mkdirSync(this.uploadsDir, { recursive: true });
    }
  }

  public async uploadFile(file: Express.Multer.File, subfolder: string = ''): Promise<UploadedFileResult> {
    const targetDir = subfolder ? path.join(this.uploadsDir, subfolder) : this.uploadsDir;
    if (!fs.existsSync(targetDir)) {
      fs.mkdirSync(targetDir, { recursive: true });
    }

    const filename = `${Date.now()}-${file.originalname.replace(/[^a-zA-Z0-9._-]/g, '_')}`;
    const destinationPath = path.join(targetDir, filename);

    if (file.buffer) {
      fs.writeFileSync(destinationPath, file.buffer);
    }

    return {
      filename,
      path: destinationPath,
      url: `/media/${subfolder ? subfolder + '/' : ''}${filename}`,
      sizeBytes: file.size,
      mimeType: file.mimetype,
    };
  }

  public getFileUrl(filename: string): string {
    return `/media/${filename}`;
  }

  /**
   * Local provider returns the same path as getFileUrl — no signing needed.
   */
  public async getSignedUrl(filename: string, _expiresInSeconds?: number): Promise<string> {
    return this.getFileUrl(filename);
  }

  public async deleteFile(filename: string): Promise<boolean> {
    const filePath = path.join(this.uploadsDir, filename);
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
      return true;
    }
    return false;
  }
}
