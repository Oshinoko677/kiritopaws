import { Check } from "lucide-react";

const STEPS = ["Pending", "Confirmed", "Processing", "Shipped", "Delivered"];

export default function OrderProgress({ status }) {
  // Paid comes after processing and before shipping
  const current = STEPS.indexOf(status === "Paid" ? "Processing" : status);
  if (current < 0) return null;

  return (
    <ol className="order-progress" aria-label="Order progress">
      {STEPS.map((step, i) => {
        const done = i < current || status === "Delivered";
        return (
          <li key={step} data-state={done ? "done" : i === current ? "current" : undefined} aria-current={i === current ? "step" : undefined}>
            <span aria-hidden="true">{done ? <Check size={14} strokeWidth={3} /> : i + 1}</span>
            {step}
          </li>
        );
      })}
    </ol>
  );
}
