import { Router } from 'express';
import { mediaController } from '../controllers/media.controller';
import { authenticate } from '../middleware/authenticate';
import { asyncHandler } from '../utils/asyncHandler';

export const mediaRouter = Router();

mediaRouter.use(authenticate);

mediaRouter.get('/:filename', asyncHandler(mediaController.streamMedia.bind(mediaController)));
