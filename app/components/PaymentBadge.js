import { ONLINE } from "../lib/payments";

const LOOKS = {
  Paid: "bg-green-50 text-green-700",
  Unpaid: "bg-amber-50 text-amber-800",
  "Refund due": "bg-red-50 text-red-700",
  Refunded: "bg-gray-100 text-gray-700",
};

// Cash orders have no online payment to show
export default function PaymentBadge({ order }) {
  if (!ONLINE.includes(order.paymentMethod)) return null;
  return <span className={`inline-block rounded-full px-3 py-0.5 text-sm ${LOOKS[order.paymentStatus] || LOOKS.Unpaid}`}>{order.paymentMethod}: {order.paymentStatus.toLowerCase()}</span>;
}
