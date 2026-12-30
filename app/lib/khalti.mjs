// Khalti web checkout (KPG-2). Only server code may import this file: it uses the secret key.
export function khaltiConfig(env = process.env) {
  if (!env.KHALTI_SECRET_KEY || !env.SUPABASE_SERVICE_ROLE_KEY) return null;
  // The live site only ever talks to the real Khalti, so test payments can't count there
  const host = env.VERCEL_ENV === "production" ? "khalti.com" : "dev.khalti.com";
  return { secret: env.KHALTI_SECRET_KEY, api: `https://${host}/api/v2/epayment/` };
}

const paisa = (amount) => Math.round(Number(amount) * 100);

async function call(path, body, config, fetcher) {
  const response = await fetcher(config.api + path, {
    method: "POST",
    cache: "no-store",
    signal: AbortSignal.timeout(10000),
    headers: { Authorization: `Key ${config.secret}`, "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  return response.json();
}

export async function startKhalti({ id, orderId, amount, origin }, config, fetcher = fetch) {
  const result = await call("initiate/", {
    return_url: `${origin}/api/pay/return/${id}`,
    website_url: origin,
    amount: paisa(amount),
    purchase_order_id: id,
    purchase_order_name: `KiritoPaws order #${orderId}`,
  }, config, fetcher);
  if (!result.pidx || !result.payment_url) throw new Error("Khalti refused: " + JSON.stringify(result));
  return { url: result.payment_url, providerId: result.pidx };
}

export async function askKhalti({ provider_id: pidx, amount }, config, fetcher = fetch) {
  // Expired and cancelled payments come back as HTTP 400 with a normal body
  const result = await call("lookup/", { pidx }, config, fetcher);
  if (!result.status) throw new Error("Khalti did not answer: " + JSON.stringify(result));
  if (result.status === "Completed" && result.pidx === pidx && result.total_amount === paisa(amount)) {
    return { state: "paid", ref: result.transaction_id };
  }
  return { state: result.status === "Pending" ? "pending" : "failed" };
}
