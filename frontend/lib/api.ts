export class ApiError extends Error {
  constructor(public status: number, message: string) {
    super(message);
  }
}

export async function api<T = void>(path: string, method = 'GET', body?: unknown): Promise<T> {
  const res = await fetch(`/api${path}`, {
    method,
    headers: { 'x-kila': '1', ...(body ? { 'content-type': 'application/json' } : {}) },
    body: body ? JSON.stringify(body) : undefined,
  });
  if (res.status === 204) return undefined as T;
  const json = await res.json().catch(() => ({}));
  if (!res.ok) {
    // Terkunci atau perangkat belum aktif: minta Gate memeriksa ulang.
    if (res.status === 423 || json.code === 'NEEDS_CODE') window.dispatchEvent(new Event('kila:access'));
    throw new ApiError(res.status, json.error || 'Server tidak bisa dihubungi');
  }
  return json as T;
}

export const errorText = (e: unknown) => (e instanceof Error ? e.message : 'Terjadi kesalahan');
