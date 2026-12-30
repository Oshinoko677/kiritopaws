import { randomUUID } from "node:crypto";
import { availableMethods, requestedOrder, serviceDb, settleOrder, startPayment } from "../../../lib/paymentServer";
import { run } from "../../../lib/supabase";

const refuse = (error, status) => Response.json({ error }, { status });

export async function POST(request) {
  try {
    const { order, userId } = await requestedOrder(request);
    if (!order || order.user_id !== userId) return refuse("Order not found.", 404);
    if (order.payment_status !== "Unpaid") return Response.json({ paid: true });
    const provider = order.payment_method;
    if (order.status === "Cancelled" || !availableMethods().includes(provider)) return refuse("This order can’t be paid online right now.", 409);

    const db = serviceDb();
    // An earlier try may have gone through, so never ask for the money twice
    const earlier = await settleOrder(db, order.id);
    if (earlier === "paid") return Response.json({ paid: true });
    if (earlier === "pending") return refuse(`${provider} is still checking your last payment. Please try again in a few minutes.`, 409);

    const id = `${order.id}-${randomUUID()}`;
    const { url, fields, providerId } = await startPayment(provider, {
      id, orderId: order.id, amount: order.total, origin: new URL(request.url).origin,
    });
    await run(db.from("online_payments").insert({ id, order_id: order.id, provider, amount: order.total, provider_id: providerId }));
    return Response.json({ url, fields });
  } catch (error) {
    console.error("Payment start failed:", error.message);
    return refuse("Could not open the payment page. Please try again.", 502);
  }
}
