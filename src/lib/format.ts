// Written by hand rather than with Intl, so every phone shows the same text.

const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

const withCommas = (n: number) => String(Math.round(n)).replace(/\B(?=(\d{3})+$)/g, ',');

/** 940, 4,210, 41K, 8.4M */
export function shortNumber(n: number): string {
  if (n >= 999_500) return `${(n / 1_000_000).toFixed(1).replace('.0', '')}M`;
  if (n >= 10_000) return `${Math.round(n / 1000)}K`;
  return withCommas(n);
}

export const plural = (n: number, word: string) => `${shortNumber(n)} ${word}${n === 1 ? '' : 's'}`;

/** Money comes from the API as whole kobo. */
export function naira(kobo: number): string {
  const rest = kobo % 100;
  return `₦${withCommas((kobo - rest) / 100)}${rest ? `.${String(rest).padStart(2, '0')}` : ''}`;
}

export function clock(seconds: number): string {
  const s = Math.max(0, Math.floor(seconds));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

/** Shows are listed in Nigerian time (UTC+1 all year), wherever the phone is: "Fri 29 Jan, 8 pm". */
export function showTime(iso: string): string {
  const t = new Date(Date.parse(iso) + 60 * 60_000);
  const hour = t.getUTCHours();
  const minutes = t.getUTCMinutes();
  const time = `${hour % 12 || 12}${minutes ? `:${String(minutes).padStart(2, '0')}` : ''} ${hour < 12 ? 'am' : 'pm'}`;
  return `${days[t.getUTCDay()]} ${t.getUTCDate()} ${months[t.getUTCMonth()]}, ${time}`;
}

export function timeAgo(iso: string, now = Date.now()): string {
  const minutes = Math.floor((now - Date.parse(iso)) / 60_000);
  if (minutes < 1) return 'just now';
  if (minutes < 60) return `${minutes} min ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours} hr ago`;
  const d = Math.floor(hours / 24);
  return d === 1 ? '1 day ago' : `${d} days ago`;
}
