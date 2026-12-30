import Link from "./StoreLink";
import { PawPrint } from "lucide-react";
import AdoptionImpact from "./AdoptionImpact";
import FaqLink from "./FaqLink";

export default function StoreFooter() {
  return (
    <footer className="store-footer" data-pull>
      <AdoptionImpact />
      <div className="store-shell store-footer-inner">
        <Link href="/" className="store-brand"><PawPrint size={20} aria-hidden="true" /> KiritoPaws</Link>
        <p>© 2026 KiritoPaws</p>
        <nav aria-label="Footer navigation">
          <Link href="/products">Shop</Link>
          <Link href="/adopt">Adopt</Link>
          <Link href="/adopt/new">Post a pet</Link>
          <FaqLink>FAQ</FaqLink>
        </nav>
      </div>
    </footer>
  );
}
