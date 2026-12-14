export const SOON_DAYS = 60;

export function daysLeft(expiry: string, today = new Date()): number | null {
  if (!expiry) return null;
  const [y, m, d] = expiry.split('-').map(Number);
  return Math.round((Date.UTC(y, m - 1, d) - Date.UTC(today.getFullYear(), today.getMonth(), today.getDate())) / 86_400_000);
}

export function status(expiry: string) {
  const days = daysLeft(expiry);
  if (days === null) return { days, label: 'Tanpa tanggal', tone: 'bg-slate-100 text-slate-600' };
  if (days < 0) return { days, label: `Lewat ${-days} hari`, tone: 'bg-red-100 text-red-700' };
  if (days <= SOON_DAYS) return { days, label: days === 0 ? 'Hari ini' : `${days} hari lagi`, tone: 'bg-amber-100 text-amber-800' };
  return { days, label: `${days} hari lagi`, tone: 'bg-emerald-100 text-emerald-700' };
}

/** File kalender (.ics) dengan pengingat 30 hari sebelumnya. Nomor dokumen tidak disertakan. */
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
