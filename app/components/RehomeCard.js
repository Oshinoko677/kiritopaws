import Link from "./StoreLink";
import { HeartHandshake } from "lucide-react";

export default function RehomeCard() {
  return (
    <Link href="/adopt/new" data-motion="card" className="store-card rehome-card">
      <HeartHandshake size={34} strokeWidth={1.6} aria-hidden="true" />
      <h3 className="store-panel-title">Have a pet to rehome?</h3>
      <p>Post them here and meet people nearby who want to adopt.</p>
      <span className="store-button">Post a pet</span>
    </Link>
  );
}
