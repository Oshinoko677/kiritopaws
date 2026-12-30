import { createClient } from "@supabase/supabase-js";

export const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
);

export async function run(query) {
  const { data, error } = await query;
  if (error) {
    // A network failure reads "TypeError: fetch failed", which means nothing to a visitor
    const offline = /fetch failed|failed to fetch|networkerror|load failed/i.test(error.message);
    throw new Error(offline ? "Can't reach the server right now. Please try again." : error.message);
  }
  return data;
}

// Runs a .range() query that asked for an exact count
export async function runPage(query) {
  const { data, error, count } = await query;
  // A page number past the end is an empty page, not a failure
  if (error?.code === "PGRST103") return { rows: [], total: 0 };
  const rows = await run({ data, error });
  return { rows, total: count ?? rows.length };
}
