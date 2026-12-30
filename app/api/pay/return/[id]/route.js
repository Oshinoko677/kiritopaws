import { serviceDb, settle } from "../../../../lib/paymentServer";
import { run } from "../../../../lib/supabase";

// eSewa and Khalti send the customer here whether or not they paid
export async function GET(request, { params }) {
  const { id } = await params;
  let state = "pending"; // if a check fails, My orders tries again
  try {
    const db = serviceDb();
    const attempt = await run(db.from("online_payments").select("*").eq("id", id).maybeSingle());
    state = attempt ? await settle(db, attempt) : "failed";
  } catch (error) {
    console.error("Payment return failed:", error.message);
  }
  return Response.redirect(new URL(`/orders?payment=${state}`, request.url), 303);
}
