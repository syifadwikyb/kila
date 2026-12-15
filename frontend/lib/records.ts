export type Category = { id: string; name: string };
export type Entry = {
    id: string; categoryId: string | null; name: string; issuer: string; number: string;
    expiry: string; hasImage: boolean; updatedAt: string;
};

export const titleOf = (e: Entry) => e.name || e.issuer || 'Tanpa nama';
export const imageUrl = (e: Entry) => `/api/records/${e.id}/image?v=${e.updatedAt}`;

/** "BCA 1234567890 a.n. Budi" */
export const nameAndNumber = (e: Entry) =>
    [e.issuer, e.number, e.name && `a.n. ${e.name}`].filter(Boolean).join(' ');

export const maskNumber = (n: string) => (n.length > 4 ? `•••• ${n.slice(-4)}` : '••••');

/** Perkecil foto; sekaligus membuang data lokasi (EXIF). Hasil: JPEG base64. */
export async function compressImage(file: File): Promise<string> {
    const bitmap = await createImageBitmap(file).catch(() => {
        throw new Error('Format foto tidak didukung. Gunakan JPG atau PNG.');
    });
    const scale = Math.min(1, 1600 / Math.max(bitmap.width, bitmap.height));
    const canvas = document.createElement('canvas');
    canvas.width = Math.round(bitmap.width * scale);
    canvas.height = Math.round(bitmap.height * scale);
    const context = canvas.getContext('2d')!;
    context.fillStyle = '#fff';
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    return canvas.toDataURL('image/jpeg', 0.8).split(',')[1];
}
