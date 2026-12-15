import { Router } from 'express';
import * as c from './categoryController.js';

export const categoryRouter = Router()
    .get('/', c.list)
    .post('/', c.create)
    .put('/:id', c.rename)
    .delete('/:id', c.remove);
