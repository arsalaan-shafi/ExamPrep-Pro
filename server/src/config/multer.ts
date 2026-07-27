import multer from 'multer';
import path from 'path';
import fs from 'fs';
import { env } from './env';
import { UploadError } from '../utils/errors';

const videoDir = path.join(env.UPLOAD_DIR, 'video');
const audioDir = path.join(env.UPLOAD_DIR, 'audio');

if (!fs.existsSync(videoDir)) fs.mkdirSync(videoDir, { recursive: true });
if (!fs.existsSync(audioDir)) fs.mkdirSync(audioDir, { recursive: true });

const videoStorage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, videoDir),
  filename: (_req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
    cb(null, `video-${uniqueSuffix}${path.extname(file.originalname) || '.webm'}`);
  },
});

const audioStorage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, audioDir),
  filename: (_req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
    cb(null, `audio-${uniqueSuffix}${path.extname(file.originalname) || '.webm'}`);
  },
});

const videoMimeTypes = ['video/webm', 'video/mp4', 'video/x-matroska'];
const audioMimeTypes = ['audio/webm', 'audio/mp3', 'audio/wav', 'audio/ogg', 'audio/mp4', 'audio/mpeg'];

export const uploadVideo = multer({
  storage: videoStorage,
  limits: { fileSize: env.MAX_VIDEO_SIZE_MB * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    if (videoMimeTypes.includes(file.mimetype) || file.mimetype.startsWith('video/')) {
      cb(null, true);
    } else {
      cb(new UploadError(`Invalid video file type: ${file.mimetype}. Allowed types: webm, mp4`));
    }
  },
});

export const uploadAudio = multer({
  storage: audioStorage,
  limits: { fileSize: env.MAX_AUDIO_SIZE_MB * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    if (audioMimeTypes.includes(file.mimetype) || file.mimetype.startsWith('audio/')) {
      cb(null, true);
    } else {
      cb(new UploadError(`Invalid audio file type: ${file.mimetype}. Allowed types: webm, mp3, wav, ogg`));
    }
  },
});
