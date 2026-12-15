import { env } from '../config/env.js';
import { text } from '../middleware/http.js';
import { cookies } from './accessMiddleware.js';
import * as service from './accessService.js';

const options = { httpOnly: true, sameSite: 'strict', secure: env.isProd, path: '/' };

export async function status(req, res) {
    const { device, unlock } = cookies(req);
    const activated = service.deviceAllowed(device);
    const pinEnabled = activated && (await service.hasPin());
    res.json({
        needsCode: !activated,
        pinEnabled,
        locked: pinEnabled && !(unlock && (await service.touch(unlock))),
        online: !!env.accessCode,
    });
}

export async function activate(req, res) {
    if (env.accessCode) {
        const token = await service.activateDevice(text(req.body?.code, 'kode', 200));
        res.cookie('kila_device', token, { ...options, maxAge: 365 * 24 * 3600 * 1000 });
    }
    res.status(204).end();
}

export async function unlock(req, res) {
    res.cookie('kila_unlock', await service.unlock(text(req.body?.pin, 'PIN', 4)), options).status(204).end();
}

export async function lock(req, res) {
    const { unlock } = cookies(req);
    if (unlock) await service.endSession(unlock);
    res.clearCookie('kila_unlock', options).status(204).end();
}

export async function setPin(req, res) {
    const token = await service.changePin(text(req.body?.current, 'PIN', 4), text(req.body?.next, 'PIN baru', 4));
    if (token) res.cookie('kila_unlock', token, options);
    else res.clearCookie('kila_unlock', options);
    res.status(204).end();
}

export async function forgetDevice(_req, res) {
    res.clearCookie('kila_unlock', options).clearCookie('kila_device', options).status(204).end();
}
