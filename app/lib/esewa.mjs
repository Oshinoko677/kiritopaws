import { createHmac } from "node:crypto";

// eSewa ePay v2. Only server code may import this file: it signs with the secret key.
const TEST_CODE = "EPAYTEST";
const SIGNED = ["total_amount", "transaction_uuid", "product_code"];

// Returns null while eSewa is not set up, which hides it from customers
export function esewaConfig(env = process.env) {
  const code = env.ESEWA_PRODUCT_CODE;
  const secret = env.ESEWA_SECRET_KEY;
  if (!code || !secret || !env.SUPABASE_SERVICE_ROLE_KEY) return null;
  const testing = code === TEST_CODE;
  // Anyone can pay with eSewa's public test accounts, so never accept them on the live site
  if (testing && env.VERCEL_ENV === "production") return null;
  return {
    code,
    secret,
    formUrl: `https://${testing ? "rc-epay" : "epay"}.esewa.com.np/api/epay/main/v2/form`,
    statusUrl: `https://${testing ? "rc" : "epay"}.esewa.com.np/api/epay/transaction/status/`,
  };
}

export function sign(fields, secret) {
  const message = SIGNED.map((name) => `${name}=${fields[name]}`).join(",");
  return createHmac("sha256", secret).update(message).digest("base64");
}

export function startEsewa({ id, amount, origin }, config) {
  const total = String(Number(amount));
  const back = `${origin}/api/pay/return/${id}`;
  const fields = {
    amount: total,
    tax_amount: "0",
    product_service_charge: "0",
    product_delivery_charge: "0",
    total_amount: total,
    transaction_uuid: id,
    product_code: config.code,
    success_url: back,
    failure_url: back,
    signed_field_names: SIGNED.join(","),
  };
  return { url: config.formUrl, fields: { ...fields, signature: sign(fields, config.secret) } };
}

// Asks eSewa directly, because anything in the visitor's address bar can be faked
export async function askEsewa({ id, amount }, config, fetcher = fetch) {
  const query = new URLSearchParams({
    product_code: config.code, total_amount: String(Number(amount)), transaction_uuid: id,
  });
  const response = await fetcher(`${config.statusUrl}?${query}`, { cache: "no-store", signal: AbortSignal.timeout(10000) });
  if (!response.ok) throw new Error("eSewa did not answer.");
  const result = await response.json();
  const matches = result.transaction_uuid === id && result.product_code === config.code
    && Number(result.total_amount) === Number(amount);
  if (result.status === "COMPLETE" && matches) return { state: "paid", ref: result.ref_id };
  if (["PENDING", "AMBIGUOUS"].includes(result.status)) return { state: "pending" };
  return { state: "failed" };
}
