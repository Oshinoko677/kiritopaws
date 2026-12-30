"use client";
import { useEffect } from "react";
import Link from "./components/StoreLink";

export default function Error({ error, retry }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <main className="max-w-md mx-auto mt-10 bg-white p-6 rounded-2xl text-center text-black">
      <p className="text-5xl">🙀</p>
      <h1 className="mt-2 text-xl font-bold">We couldn&apos;t load this page</h1>
      <p className="mt-2 text-sm text-gray-500">
        Our data service may be temporarily unavailable. Please try again in a moment.
      </p>
      <div className="mt-4 flex justify-center gap-3">
        <button type="button" onClick={() => retry()} className="bg-purple-700 text-white px-6 py-2 rounded-full">
          Try again
        </button>
        <Link href="/" className="bg-purple-100 text-purple-900 px-6 py-2 rounded-full">Go home</Link>
      </div>
    </main>
  );
}
