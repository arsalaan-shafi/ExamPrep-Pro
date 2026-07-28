import {
  BlobServiceClient,
  StorageSharedKeyCredential,
  generateBlobSASQueryParameters,
  BlobSASPermissions,
} from '@azure/storage-blob';
import { IStorageProvider, UploadedFileResult } from './IStorageProvider';
import { logger } from '../../utils/logger';

/**
 * AzureBlobStorageProvider — Production-grade storage via Azure Blob Storage.
 * Configured via environment variables:
 *   AZURE_STORAGE_ACCOUNT_NAME, AZURE_STORAGE_ACCOUNT_KEY, AZURE_STORAGE_CONTAINER
 */
export class AzureBlobStorageProvider implements IStorageProvider {
  private client: BlobServiceClient;
  private containerName: string;
  private accountName: string;
  private accountKey: string;

  constructor() {
    this.accountName = process.env.AZURE_STORAGE_ACCOUNT_NAME || '';
    this.accountKey = process.env.AZURE_STORAGE_ACCOUNT_KEY || '';
    this.containerName = process.env.AZURE_STORAGE_CONTAINER || '';

    if (!this.accountName || !this.containerName) {
      throw new Error('[AzureStorageProvider] AZURE_STORAGE_ACCOUNT_NAME and AZURE_STORAGE_CONTAINER are required.');
    }

    const connectionString = `DefaultEndpointsProtocol=https;AccountName=${this.accountName};AccountKey=${this.accountKey};EndpointSuffix=core.windows.net`;
    this.client = BlobServiceClient.fromConnectionString(connectionString);

    logger.info(`[AzureStorageProvider] Initialized. Container: ${this.containerName}`);
  }

  public async uploadFile(file: Express.Multer.File, subfolder: string = ''): Promise<UploadedFileResult> {
    const safeFilename = `${Date.now()}-${file.originalname.replace(/[^a-zA-Z0-9._-]/g, '_')}`;
    const blobName = subfolder ? `${subfolder}/${safeFilename}` : safeFilename;

    const containerClient = this.client.getContainerClient(this.containerName);
    const blockBlobClient = containerClient.getBlockBlobClient(blobName);

    await blockBlobClient.uploadData(file.buffer, {
      blobHTTPHeaders: { blobContentType: file.mimetype },
    });

    const url = blockBlobClient.url;
    logger.info(`[AzureStorageProvider] Uploaded file: ${blobName}`);

    return {
      filename: blobName,
      path: blobName,
      url,
      sizeBytes: file.size,
      mimeType: file.mimetype,
    };
  }

  public getFileUrl(filename: string): string {
    return `https://${this.accountName}.blob.core.windows.net/${this.containerName}/${filename}`;
  }

  public async getSignedUrl(filename: string, expiresInSeconds: number = 3600): Promise<string> {
    const sharedKeyCredential = new StorageSharedKeyCredential(this.accountName, this.accountKey);

    const sasToken = generateBlobSASQueryParameters(
      {
        containerName: this.containerName,
        blobName: filename,
        permissions: BlobSASPermissions.parse('r'),
        expiresOn: new Date(Date.now() + expiresInSeconds * 1000),
      },
      sharedKeyCredential
    ).toString();

    return `${this.getFileUrl(filename)}?${sasToken}`;
  }

  public async deleteFile(filename: string): Promise<boolean> {
    try {
      const containerClient = this.client.getContainerClient(this.containerName);
      const blockBlobClient = containerClient.getBlockBlobClient(filename);
      await blockBlobClient.delete();
      logger.info(`[AzureStorageProvider] Deleted file: ${filename}`);
      return true;
    } catch (err: any) {
      logger.error(`[AzureStorageProvider] Failed to delete file ${filename}: ${err.message}`);
      return false;
    }
  }
}
