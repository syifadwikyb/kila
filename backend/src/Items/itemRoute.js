import { Router } from 'express';
import { requireAuth } from '../middleware/requireAuth.js';
import * as c from './itemController.js';

export const itemRouter = Router()
  .use(requireAuth)
  .get('/', c.list)
  .post('/', c.create)
  .get('/:id/image', c.getImage)
  .put('/:id', c.update)
  .delete('/:id', c.remove);
