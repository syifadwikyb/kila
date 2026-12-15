import { HttpError } from '../middleware/http.js';
import * as service from './accessService.js';

const read = (req, name) => req.headers.cookie?.match(new RegExp(`(?:^|;\\s*)${name}=([a-f0-9]{64})`))?.[1];
export const cookies = (req) => ({ device: read(req, 'kila_device'), unlock: read(req, 'kila_unlock') });

export function requireDevice(req, _res, next) {
    if (!service.deviceAllowed(cookies(req).device)) {
        throw new HttpError(401, 'Perangkat belum diaktifkan', 'NEEDS_CODE');
    }
    next();
}

export async function requireUnlocked(req, _res, next) {
    const { unlock } = cookies(req);
    if ((await service.hasPin()) && !(unlock && (await service.touch(unlock)))) {
        throw new HttpError(423, 'Terkunci', 'LOCKED');
    }
    next();
}
