// Parse only the observed GIS-team format; never guess at malformed entries.
export function parseOwnershipText(text) {
  if (typeof text !== "string" || !text.trim()) return { valid: true, rows: [] };
  const lines = text.split(/\r?\n/).filter(line => line.trim());
  const rows = [];
  for (const line of lines) {
    const m = line.match(/^\s*\d+\)\s*Khewat:\s*([^|]*)\s*\|\s*Name:\s*([^|]*)\s*\|\s*NIC:\s*([^|]*)\s*\|\s*Mobile:\s*([^|]*)\s*\|\s*Area:\s*([^|]*)\s*$/);
    if (!m) return { valid: false, rows: [] };
    rows.push({ khewat: m[1].trim(), name: m[2].trim(), nic: m[3].trim(), mobile: m[4].trim(), area: m[5].trim() });
  }
  return { valid: true, rows };
}
