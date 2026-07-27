import { Router } from 'express';
import { authenticate } from '../middleware/authenticate';

export const examsRouter = Router();

examsRouter.get('/', authenticate, (_req, res) => {
  res.json({ success: true, data: [] });
});
