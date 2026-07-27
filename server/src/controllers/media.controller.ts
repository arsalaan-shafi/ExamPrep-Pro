import { Request, Response } from 'express';
import { mediaService } from '../services/media.service';

export class MediaController {
  async streamMedia(req: Request, res: Response): Promise<void> {
    const { fullPath, mimeType } = await mediaService.getMediaFilePath(req.params.filename);
    res.setHeader('Content-Type', mimeType);
    res.sendFile(fullPath);
  }
}

export const mediaController = new MediaController();
