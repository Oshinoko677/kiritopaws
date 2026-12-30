import { requestedOrder, serviceDb, settleOrder } from "../../../lib/paymentServer";

// Lets a customer or an admin check an order's payment again
export async function POST(request) {
  try {
    const { order } = await requestedOrder(request);
    if (!order) return Response.json({ error: "Order not found." }, { status: 404 });
    return Response.json({ state: await settleOrder(serviceDb(), order.id) });
  } catch (error) {
    console.error("Payment check failed:", error.message);
    return Response.json({ error: "Could not check the payment. Please try again." }, { status: 502 });
  }
}
