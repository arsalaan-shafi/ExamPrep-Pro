import { IStorageProvider } from './IStorageProvider';
import { LocalStorageProvider } from './LocalStorageProvider';
import { logger } from '../../utils/logger';

let storageProviderInstance: IStorageProvider | null = null;

/**
 * CloudStorageFactory — returns the configured storage provider singleton.
 *
 * Configuration via STORAGE_PROVIDER environment variable:
 *   LOCAL  — Development only. Rejected in NODE_ENV=production.
 *   S3     — AWS S3 (requires AWS_REGION, AWS_S3_BUCKET)
 *   GCS    — Google Cloud Storage (requires GCS_BUCKET)
 *   AZURE  — Azure Blob Storage (requires AZURE_STORAGE_ACCOUNT_NAME, AZURE_STORAGE_CONTAINER)
 */
export class CloudStorageFactory {
  public static getStorageProvider(): IStorageProvider {
    if (storageProviderInstance) return storageProviderInstance;

    const providerType = (process.env.STORAGE_PROVIDER || 'LOCAL').toUpperCase();
    const isProduction = process.env.NODE_ENV === 'production';

    // Enforce production cloud storage requirement
    if (isProduction && providerType === 'LOCAL') {
      const msg =
        '[CloudStorageFactory] FATAL: LOCAL storage is not allowed in production. ' +
        'Set STORAGE_PROVIDER to S3, GCS, or AZURE.';
      logger.error(msg);
      throw new Error(msg);
    }

    switch (providerType) {
      case 'S3': {
        const { S3StorageProvider } = require('./S3StorageProvider');
        storageProviderInstance = new S3StorageProvider();
        logger.info('[CloudStorageFactory] Using AWS S3 storage provider.');
        break;
      }
      case 'GCS': {
        const { GCSStorageProvider } = require('./GCSStorageProvider');
        storageProviderInstance = new GCSStorageProvider();
        logger.info('[CloudStorageFactory] Using Google Cloud Storage provider.');
        break;
      }
      case 'AZURE': {
        const { AzureBlobStorageProvider } = require('./AzureBlobStorageProvider');
        storageProviderInstance = new AzureBlobStorageProvider();
        logger.info('[CloudStorageFactory] Using Azure Blob Storage provider.');
        break;
      }
      case 'LOCAL':
      default: {
        storageProviderInstance = new LocalStorageProvider();
        if (isProduction) {
          // Should not reach here due to guard above, but safety net
          throw new Error('[CloudStorageFactory] LOCAL storage rejected in production.');
        }
        logger.warn('[CloudStorageFactory] Using LOCAL storage. NOT suitable for production.');
        break;
      }
    }

    if (!storageProviderInstance) {
      throw new Error('[CloudStorageFactory] FATAL: No storage provider could be initialized. Check STORAGE_PROVIDER configuration.');
    }

    return storageProviderInstance;
  }

  /**
   * Resets the singleton — used in tests to swap providers.
   */
  public static reset(): void {
    storageProviderInstance = null;
  }
}
