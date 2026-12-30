"use client";
import { useEffect } from "react";
import Link from "./components/StoreLink";
import StoreMessage from "./components/StoreMessage";

export default function Error({ error, retry }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <StoreMessage
      title="We couldn’t load this page"
      actions={<>
        <button type="button" onClick={() => retry()} className="store-button">Try again</button>
        <Link href="/" className="store-button store-button-outline">Go home</Link>
      </>}
    >
      Something went wrong on our side. Please try again in a moment.
    </StoreMessage>
  );
}
