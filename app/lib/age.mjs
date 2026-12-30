// Age is stored as text, in years
export const isValidAge = (value) => /^\s*(\d+(\.\d+)?)?\s*$/.test(String(value ?? ""));

// "2" reads "2 years". Older free text such as "6 months" is shown as typed.
export function formatAge(value) {
  const age = String(value ?? "").trim();
  if (!age || !isValidAge(age)) return age;
  return age + (Number(age) === 1 ? " year" : " years");
}
