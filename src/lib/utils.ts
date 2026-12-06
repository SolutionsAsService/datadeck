export const cn = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(' ');
export const fmtDate = (s: string | Date) => new Date(s).toLocaleString('en-GB', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'UTC' }) + ' UTC';
export const shortId = (id: string) => id.slice(0, 8);
