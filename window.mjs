// Inputs are fictional source names and UTC timestamps at second precision.
const validName = value => typeof value === 'string' && /^[a-z][a-z0-9-]{0,39}$/.test(value);

function utc(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}Z$/.test(value)) return false;
  const time = Date.parse(value);
  return Number.isFinite(time) && new Date(time).toISOString() === value.slice(0, -1) + '.000Z';
}

export function assessWindow(input) {
  const { inventory, records, start, end } = input ?? {};
  const invalid = { status: 'UNKNOWN' };
  if (!utc(start) || !utc(end) || start > end || !Array.isArray(records) ||
      !Array.isArray(inventory) || !inventory.length || !Array.from(inventory).every(validName)) return invalid;
  const expected = new Set(inventory);
  if (expected.size !== inventory.length) return invalid;

  const latest = new Map();
  const unexpected = new Set();
  const future = new Set();
  for (const record of records) {
    const { source, captured } = record ?? {};
    if (!validName(source) || !utc(captured)) return invalid;
    if (!expected.has(source)) unexpected.add(source);
    if (captured > end) future.add(source);
    if (!expected.has(source) || captured > end) continue;
    // Normalized UTC strings sort in chronological order.
    if (!latest.has(source) || captured > latest.get(source)) latest.set(source, captured);
  }

  const current = [], stale = [], missing = [];
  for (const source of [...expected].sort()) {
    if (!latest.has(source)) missing.push(source);
    else if (latest.get(source) < start) stale.push(source);
    else current.push(source);
  }
  const status = missing.length || stale.length ? 'GAP'
    : unexpected.size || future.size ? 'REVIEW' : 'COMPLETE';
  return { status, current, stale, missing, unexpected: [...unexpected].sort(), future: [...future].sort() };
}
