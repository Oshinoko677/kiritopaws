import Link from "./components/StoreLink";
import StoreMessage from "./components/StoreMessage";

export default function NotFound() {
  return (
    <StoreMessage
      title="Page not found"
      actions={<>
        <Link href="/products" className="store-button">Shop</Link>
        <Link href="/adopt" className="store-button store-button-outline">Adopt a pet</Link>
      </>}
    >
      This page or listing isn’t here. It may have been removed.
    </StoreMessage>
  );
}
