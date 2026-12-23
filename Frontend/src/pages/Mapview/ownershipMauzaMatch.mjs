// Confirm the IDs belong to the same Mauza in both administrative datasets.
const text = (value) => String(value ?? '').trim().toLocaleLowerCase().replace(/[^\p{L}\p{N}]+/gu, '');
const id = (value) => value == null || String(value).trim() === '' ? '' : String(value).trim();

export function isSameOwnershipMauza(verified, ruda, selectedId) {
  const a = verified?.properties || {};
  const b = ruda?.properties || {};
  const expected = id(selectedId);
  const aId = id(a.mauza_id ?? verified?.id);
  const bId = id(b.mauza_id ?? ruda?.id);
  const aDistrict = id(a.dist_id ?? a.district_id);
  const bDistrict = id(b.dist_id ?? b.district_id ?? b.district);
  const aTehsil = id(a.tehsil_id);
  const bTehsil = id(b.tehsil_id ?? b.tehsil);
  const aName = text(a.mauza ?? a.mouza ?? a.mauza_name);
  const bName = text(b.mauza ?? b.mouza ?? b.mauza_name);
  return Boolean(expected && aId === expected && bId === expected && aName && aName === bName &&
    aDistrict && aDistrict === bDistrict && aTehsil && aTehsil === bTehsil);
}
