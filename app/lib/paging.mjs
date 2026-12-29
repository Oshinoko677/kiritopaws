export const PAGE_SIZE = 12;
export const ADMIN_PAGE_SIZE = 20;

export function parsePage(value) {
  const n = Number(value);
  return Number.isSafeInteger(n) && n > 0 && n <= 100000 ? n : 1;
}

export function pageRange(page, size) {
  const from = (page - 1) * size;
  return [from, from + size - 1];
}

// "Contains" pattern for ilike, with the visitor's % _ \ treated as plain text.
// PostgREST also reads * as a wildcard and has no escape for it, so it is dropped.
export function likePattern(term) {
  return "%" + String(term).replaceAll("*", "").replace(/[\\%_]/g, "\\$&") + "%";
}

// Value for .or(): match the term in any of the columns.
// Quoting keeps commas and brackets in the term from being read as filter syntax.
export function anyColumnFilter(columns, term) {
  const quoted = '"' + likePattern(term).replace(/[\\"]/g, "\\$&") + '"';
  return columns.map((c) => `${c}.ilike.${quoted}`).join(",");
}
