import { availableMethods } from "../../lib/paymentServer";

export const dynamic = "force-dynamic";

// Tells the checkout page which online payments to offer
export async function GET() {
  return Response.json({ methods: availableMethods() });
}
