export interface UploadedFileResult {
  filename: string;
  path: string;
  url: string;
  sizeBytes: number;
  mimeType: string;
}

/**
 * Abstraction interface for all storage providers.
 * Implementations: LocalStorageProvider, S3StorageProvider, GCSStorageProvider, AzureBlobStorageProvider
 */
export interface IStorageProvider {
  /**
   * Upload a file to the storage backend.
   */
  uploadFile(file: Express.Multer.File, subfolder?: string): Promise<UploadedFileResult>;

  /**
   * Get a public or semi-public URL for a stored file.
   */
  getFileUrl(filename: string): string;

  /**
   * Generate a pre-signed URL for secure, time-limited direct access.
   * For local storage, returns the same URL as getFileUrl.
   */
  getSignedUrl(filename: string, expiresInSeconds?: number): Promise<string>;

  /**
   * Delete a file from storage. Returns true if deleted, false if not found.
   */
  deleteFile(filename: string): Promise<boolean>;
}
