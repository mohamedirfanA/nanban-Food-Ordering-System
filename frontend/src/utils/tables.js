export const TABLES = [
  { id: 'table-ac-01', name: 'Table AC 01', slug: 'table-ac-01' },
  { id: 'table-ac-02', name: 'Table AC 02', slug: 'table-ac-02' },
  { id: 'table-01', name: 'Table 01', slug: 'table-01' },
  { id: 'table-02', name: 'Table 02', slug: 'table-02' },
];

export function findTableByParam(rawValue) {
  if (!rawValue) return null;
  let decoded = String(rawValue);
  try {
    decoded = decodeURIComponent(decoded);
  } catch {
    // keep raw string if decode fails
  }
  const normalized = decoded.trim().toLowerCase();
  return (
    TABLES.find(
      (t) =>
        t.slug.toLowerCase() === normalized ||
        t.name.toLowerCase() === normalized ||
        t.id.toLowerCase() === normalized
    ) || null
  );
}

export function getTableQrUrl(table, origin) {
  const baseOrigin =
    origin || (typeof window !== 'undefined' ? window.location.origin : '');
  return `${baseOrigin}/table/${encodeURIComponent(table.slug)}`;
}

export function formatTableDisplay(tableValue) {
  if (!tableValue) return 'N/A';
  const trimmed = String(tableValue).trim();
  if (!trimmed) return 'N/A';
  if (/^table\s+/i.test(trimmed)) return trimmed;
  return `Table ${trimmed}`;
}
