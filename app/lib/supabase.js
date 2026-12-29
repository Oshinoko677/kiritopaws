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
