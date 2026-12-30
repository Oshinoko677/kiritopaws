import Link from "./components/StoreLink";

export default function NotFound() {
  return (
    <main className="max-w-md mx-auto mt-10 bg-white p-6 rounded-2xl text-center text-black">
      <p className="text-5xl">🐾</p>
      <h1 className="mt-2 text-xl font-bold">Page not found</h1>
      <p className="mt-2 text-sm text-gray-500">The page or listing you wanted is not here. It may have been removed.</p>
      <div className="mt-4 flex justify-center gap-3">
        <Link href="/products" className="bg-purple-700 text-white px-6 py-2 rounded-full">Shop</Link>
        <Link href="/adopt" className="bg-purple-100 text-purple-900 px-6 py-2 rounded-full">Adopt a pet</Link>
      </div>
    </main>
  );
}
