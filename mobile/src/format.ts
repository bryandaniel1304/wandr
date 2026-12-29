const DAYS = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
const MONTHS = [
  'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
  'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember',
];
const MONTHS_SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];

export function jakartaToday() {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Jakarta' }).format(new Date());
}

export function addDays(iso: string, days: number) {
  const [y, m, d] = iso.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  dt.setUTCDate(dt.getUTCDate() + days);
  return dt.toISOString().slice(0, 10);
}

export function weekdayIndex(iso: string) {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(Date.UTC(y, m - 1, d)).getUTCDay();
}

export function nextSaturday(from = jakartaToday()) {
  const delta = (6 - weekdayIndex(from) + 7) % 7 || 7;
  return addDays(from, delta);
}

export function formatLongDate(iso: string) {
  const [y, m, d] = iso.split('-').map(Number);
  return `${DAYS[weekdayIndex(iso)]}, ${d} ${MONTHS[m - 1]} ${y}`;
}

export function formatShortDate(iso: string) {
  const [, m, d] = iso.split('-').map(Number);
  return `${DAYS[weekdayIndex(iso)].slice(0, 3)}, ${d} ${MONTHS_SHORT[m - 1]}`;
}

export function formatIDR(amount: number) {
  const n = Math.round(amount || 0).toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  return `Rp ${n}`;
}

export function formatRb(amount: number) {
  const value = Math.round(amount || 0);
  if (value >= 1_000_000) {
    const jt = Math.round((value / 1_000_000) * 10) / 10;
    const text = Number.isInteger(jt) ? String(jt) : String(jt).replace('.', ',');
    return `Rp ${text}jt`;
  }
  return `Rp ${Math.round(value / 1000)}rb`;
}

export function greeting() {
  const hour = Number(
    new Intl.DateTimeFormat('en-GB', {
      timeZone: 'Asia/Jakarta',
      hour: 'numeric',
      hourCycle: 'h23',
    }).format(new Date()),
  );
  if (hour < 11) return 'Selamat pagi,';
  if (hour < 15) return 'Selamat siang,';
  if (hour < 18) return 'Selamat sore,';
  return 'Selamat malam,';
}

export function jakartaDayKey(isoDateTime: string) {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Jakarta' }).format(new Date(isoDateTime));
}

export function chatDayLabel(isoDateTime: string) {
  const key = jakartaDayKey(isoDateTime);
  if (key === jakartaToday()) return 'Hari ini';
  return formatLongDate(key);
}

export function chatClock(isoDateTime: string) {
  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Asia/Jakarta',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  }).format(new Date(isoDateTime));
  return parts.replace(':', '.');
}

export function tierName(tier: string) {
  return tier === 'full' ? 'Wandr Full' : 'Wandr Plan';
}

export function partyLabel(type: string, count: number) {
  if (type === 'sendiri') return 'Sendiri';
  if (type === 'berdua') return 'Berdua';
  return `Grup · ${count} orang`;
}

export const AREAS = [
  'Jakarta Selatan',
  'Jakarta Pusat',
  'Jakarta Utara',
  'Jakarta Barat',
  'Jakarta Timur',
  'Bebas',
];

export const FORM_VIBES = [
  { id: 'Romantis', icon: 'heart' },
  { id: 'Santai', icon: 'cafe' },
  { id: 'Kuliner', icon: 'restaurant' },
  { id: 'Outdoor', icon: 'leaf' },
  { id: 'Heritage', icon: 'business' },
  { id: 'Seni', icon: 'color-palette' },
];

export function vibeFromSlug(slug: string) {
  if (slug === 'date-night') return 'Romantis';
  if (slug === 'kuliner') return 'Kuliner';
  if (slug === 'heritage') return 'Heritage';
  if (slug === 'alam') return 'Outdoor';
  if (slug === 'seni') return 'Seni';
  return 'Romantis';
}

export function statusTone(status: string) {
  if (status === 'confirmed' || status === 'ticket_bought' || status === 'table') return 'green' as const;
  if (status === 'waiting' || status === 'processing') return 'amber' as const;
  return 'muted' as const;
}
