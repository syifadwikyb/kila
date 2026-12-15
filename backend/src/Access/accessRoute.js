import { Router } from 'express';
import * as c from './accessController.js';
import { requireDevice, requireUnlocked } from './accessMiddleware.js';

export const accessRouter = Router()
    .get('/', c.status)
    .post('/activate', c.activate)
    .post('/unlock', requireDevice, c.unlock)
    .post('/lock', requireDevice, c.lock)
    .post('/pin', requireDevice, requireUnlocked, c.setPin)
    .post('/forget', c.forgetDevice);
