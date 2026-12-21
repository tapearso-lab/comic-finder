import { exact } from './contracts.mjs';

const chicago = new Intl.DateTimeFormat('en-US', { timeZone: 'America/Chicago',
  year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', hourCycle: 'h23' });

// Calendar arithmetic, never a 24-hour subtraction from the instant.
export function epoch(time) {
  const parts = Object.fromEntries(chicago.formatToParts(time).map(p => [p.type, Number(p.value)]));
  const day = Date.UTC(parts.year, parts.month - 1, parts.day) / 86400000;
  if (!Number.isSafeInteger(day)) throw new Error('calendar');
  return day - Number(parts.hour < 3);
}

export async function identities(key, client, time) {
  const today = epoch(time);
  const derive = day => key('client', JSON.stringify([day, client]));
  const current = await derive(today), previous = await derive(today - 1);
  if (current === previous) throw new Error('rotation');
  return { current, previous, matches(value) { return value === current || value === previous; },
    fresh(end) { return epoch(end) === today; } };
}

export function validSession(key, row, duration, time) {
  return /^session:[a-f0-9]{64}$/.test(key) &&
    exact(row, ['kind', 'client', 'environmentKey', 'generation', 'issued', 'expires']) &&
    /^client:[a-f0-9]{64}$/.test(row.client) && /^environment:[a-f0-9]{64}$/.test(row.environmentKey) &&
    Number.isSafeInteger(row.generation) && row.generation >= 0 &&
    Number.isSafeInteger(row.issued) && row.issued >= 0 && row.issued <= time &&
    row.expires === row.issued + duration;
}
