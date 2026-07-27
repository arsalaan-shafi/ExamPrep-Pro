import path from 'path';
import fs from 'fs';
import { env } from '../config/env';
import { NotFoundError } from '../utils/errors';

export class MediaService {
  async getMediaFilePath(filename: string): Promise<{ fullPath: string; mimeType: string }> {
    const videoPath = path.join(env.UPLOAD_DIR, 'video', filename);
    const audioPath = path.join(env.UPLOAD_DIR, 'audio', filename);

    let fullPath: string | null = null;
    let mimeType = 'application/octet-stream';

    if (fs.existsSync(videoPath)) {
      fullPath = videoPath;
      mimeType = filename.endsWith('.mp4') ? 'video/mp4' : 'video/webm';
    } else if (fs.existsSync(audioPath)) {
      fullPath = audioPath;
      mimeType = filename.endsWith('.mp3') ? 'audio/mp3' : filename.endsWith('.wav') ? 'audio/wav' : 'audio/webm';
    }

    if (!fullPath) {
      throw new NotFoundError(`Media file '${filename}' not found`);
    }

    return { fullPath, mimeType };
  }
}

export const mediaService = new MediaService();
