import { createClient } from "@supabase/supabase-js";
import { askEsewa, esewaConfig, startEsewa } from "./esewa.mjs";
import { askKhalti, khaltiConfig, startKhalti } from "./khalti.mjs";
import { run } from "./supabase";

const PROVIDERS = {
  eSewa: { config: esewaConfig, start: startEsewa, ask: askEsewa },
  Khalti: { config: khaltiConfig, start: startKhalti, ask: askKhalti },
};
const options = { auth: { persistSession: false, autoRefreshToken: false } };

export const availableMethods = () => Object.keys(PROVIDERS).filter((name) => PROVIDERS[name].config());

// Skips row level security, so use it only for payment records
export const serviceDb = () =>
  createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY, options);

// Reads the order as the person asking, so the database decides whether they may see it
export async function requestedOrder(request) {
  const token = request.headers.get("authorization")?.replace(/^Bearer /, "");
  const { orderId } = await request.json().catch(() => ({}));
  if (!token || !Number.isSafeInteger(orderId)) return {};
  const db = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY, {
    ...options, global: { headers: { Authorization: `Bearer ${token}` } },
  });
  const { data } = await db.auth.getUser(token);
  if (!data.user) return {};
  const order = await run(db.from("orders").select("*").eq("id", orderId).maybeSingle());
  return { order, userId: data.user.id };
}

export function startPayment(provider, details) {
  const { config, start } = PROVIDERS[provider];
  return start(details, config());
}

// Checks one payment attempt with its provider and records it if it was paid
export async function settle(db, attempt) {
  if (attempt.paid_at) return "paid";
  const { config, ask } = PROVIDERS[attempt.provider];
  const settings = config();
  if (!settings) throw new Error(`${attempt.provider} is not set up.`);
  const { state, ref } = await ask(attempt, settings);
  if (state === "paid") await run(db.rpc("confirm_online_payment", { p_id: attempt.id, p_ref: ref }));
  return state;
}

// Catches customers who paid but closed the page before coming back
export async function settleOrder(db, orderId) {
  const attempts = await run(
    db.from("online_payments").select("*").eq("order_id", orderId).order("created_at", { ascending: false }).limit(5),
  );
  const states = await Promise.all(attempts.map((attempt) => settle(db, attempt)));
  return ["paid", "pending"].find((state) => states.includes(state)) || "failed";
}
