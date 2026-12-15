import { createHash, createHmac, randomBytes, scryptSync, timingSafeEqual } from 'node:crypto';
import { env } from '../config/env.js';
import { HttpError } from '../middleware/http.js';
import * as repo from './accessRepository.js';

const sha = (value) => createHash('sha256').update(value).digest();
const same = (a, b) => timingSafeEqual(sha(a), sha(b));
const locked = () => new HttpError(429, 'Terlalu banyak percobaan. Coba lagi 15 menit lagi.');

export const deviceToken = () =>
    createHmac('sha256', env.appSecret).update(`device:${env.accessCode}`).digest('hex');

export const deviceAllowed = (token) => !env.accessCode || (!!token && same(token, deviceToken()));

export async function activateDevice(code) {
    if (!(await repo.takeAttempt('access'))) throw locked();
    if (!same(code, env.accessCode)) throw new HttpError(401, 'Kode akses salah');
    await repo.clearAttempts('access');
    return deviceToken();
}

function hashPin(pin) {
    const salt = randomBytes(16);
    return `${salt.toString('hex')}:${scryptSync(`${env.appSecret}:${pin}`, salt, 32).toString('hex')}`;
}

async function checkPin(pin) {
    const { pin_hash: stored } = await repo.state();
    if (!stored) return;
    if (!(await repo.takeAttempt('pin'))) throw locked();
    const [salt, hash] = stored.split(':');
    const actual = scryptSync(`${env.appSecret}:${pin}`, Buffer.from(salt, 'hex'), 32);
    if (!timingSafeEqual(actual, Buffer.from(hash, 'hex'))) throw new HttpError(401, 'PIN salah');
    await repo.clearAttempts('pin');
}

export async function startSession() {
    const token = randomBytes(32).toString('hex');
    await repo.insertSession(sha(token).toString('hex'));
    return token;
}
export const touch = (token) => repo.touchSession(sha(token).toString('hex'));
export const endSession = (token) => repo.deleteSession(sha(token).toString('hex'));
export const hasPin = async () => !!(await repo.state()).pin_hash;

export async function unlock(pin) {
    await checkPin(pin);
    return startSession();
}

/** pin baru kosong = matikan PIN. PIN lama wajib kalau sudah aktif. */
export async function changePin(current, next) {
    if (next && !/^\d{4}$/.test(next)) throw new HttpError(400, 'PIN harus 4 angka');
    await checkPin(current);
    await repo.setPin(next ? hashPin(next) : null);
    await repo.deleteAllSessions();
    return next ? startSession() : null;
}
