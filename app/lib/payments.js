import { supabase } from "./supabase";

export const ONLINE = ["eSewa", "Khalti"];

// Which of them the site has been set up for
export async function onlineMethods() {
  try {
    return (await (await fetch("/api/pay")).json()).methods || [];
  } catch {
    return [];
  }
}

async function post(path, orderId) {
  const { data } = await supabase.auth.getSession();
  const response = await fetch("/api/pay/" + path, {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${data.session?.access_token}` },
    body: JSON.stringify({ orderId }),
  });
  const result = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(result.error || "Could not reach the payment service. Please try again.");
  return result;
}

// Returns "paid", "pending" or "failed"
export const checkPayment = async (orderId) => (await post("check", orderId)).state;

// Leaves for eSewa or Khalti. Returns "paid" instead if the order turned out to be paid already.
export async function payOnline(orderId) {
  const { paid, url, fields } = await post("start", orderId);
  if (paid) return "paid";
  if (!fields) {
    window.location.assign(url); // Khalti needs only a link
    return "leaving";
  }
  const form = document.createElement("form");
  form.method = "POST";
  form.action = url;
  for (const [name, value] of Object.entries(fields)) {
    const input = document.createElement("input");
    input.type = "hidden";
    input.name = name;
    input.value = value;
    form.append(input);
  }
  document.body.append(form);
  form.submit();
  return "leaving";
}
