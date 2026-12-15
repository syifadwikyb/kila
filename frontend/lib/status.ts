export const SOON_DAYS = 60;

export function daysLeft(expiry: string, today = new Date()): number | null {
  if (!expiry) return null;
  const [y, m, d] = expiry.split('-').map(Number);
  return Math.round((Date.UTC(y, m - 1, d) - Date.UTC(today.getFullYear(), today.getMonth(), today.getDate())) / 86_400_000);
}

export const isUrgent = (expiry: string) => {
  const days = daysLeft(expiry);
  return days !== null && days <= SOON_DAYS;
};

export function status(expiry: string) {
  const days = daysLeft(expiry);
  if (days === null) return null;
  if (days < 0) return { label: `Lewat ${-days} hari`, tone: 'bg-red-50 text-red-700' };
  if (days <= SOON_DAYS) return { label: days === 0 ? 'Hari ini' : `${days} hari lagi`, tone: 'bg-amber-50 text-amber-800' };
  return { label: 'Aktif', tone: 'bg-emerald-50 text-emerald-700' };
}

export const formatDate = (expiry: string) =>
  expiry
    ? new Date(`${expiry}T00:00:00`).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })
    : '–';

/** File kalender (.ics) dengan pengingat 30 hari sebelumnya. Nomor tidak disertakan. */
export function calendarFile(id: string, title: string, expiry: string): string {
  const day = (offset: number) => {
    const d = new Date(`${expiry}T00:00:00Z`);
    d.setUTCDate(d.getUTCDate() + offset);
    return d.toISOString().slice(0, 10).replaceAll('-', '');
  };
  const text = title.replace(/[\;,]/g, '\\$&').replace(/\r?\n/g, ' ');
  return [
    'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Kila//ID', 'BEGIN:VEVENT',
    `UID:${id}@kila`, `DTSTAMP:${new Date().toISOString().replace(/[-:]|\.\d{3}/g, '')}`,
    `DTSTART;VALUE=DATE:${day(0)}`, `DTEND;VALUE=DATE:${day(1)}`, `SUMMARY:Jatuh tempo: ${text}`,
    'BEGIN:VALARM', 'TRIGGER:-P30D', 'ACTION:DISPLAY', `DESCRIPTION:${text}`, 'END:VALARM',
    'END:VEVENT', 'END:VCALENDAR',
  ].join('\r\n');
}
