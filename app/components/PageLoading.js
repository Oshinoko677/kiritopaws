"use client";

import { Suspense } from "react";
import { usePathname } from "next/navigation";
import { usePendingPage } from "../lib/pendingPage";
import { PageSkeleton } from "./Skeleton";

// Swaps the old page for a skeleton of the next one while it loads.
// The old page is only hidden, because the link that was clicked may be inside it.
export default function PageLoading({ children }) {
  const pathname = usePathname();
  const pending = usePendingPage();

  return (
    <>
      {pending && <div className="page-skeleton"><PageSkeleton pathname={pending.split(/[?#]/)[0]} /></div>}
      <div className="page-content">
        <Suspense fallback={<PageSkeleton pathname={pathname} />}>{children}</Suspense>
      </div>
    </>
  );
}
