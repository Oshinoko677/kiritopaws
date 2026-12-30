// The same rule as place_order in supabase/setup.sql
export function isValidPhone(value) {
  const phone = String(value).trim();
  return /^[+]?[0-9 ()-]{7,20}$/.test(phone) && phone.replace(/[^0-9]/g, "").length >= 7;
}
