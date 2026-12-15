import { Router } from 'express';
import * as c from './recordController.js';

export const recordRouter = Router()
    .get('/', c.list)
    .post('/', c.create)
    .get('/:id/image', c.image)
    .put('/:id', c.update)
    .delete('/:id', c.remove);
