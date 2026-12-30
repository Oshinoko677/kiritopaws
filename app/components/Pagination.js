import Link from "./StoreLink";

// Links when given hrefFor, buttons when given onPage
export default function Pagination({ page, total, size, hrefFor, onPage }) {
  const pages = Math.max(1, Math.ceil(total / size));
  if (pages === 1 && page === 1) return null;
  const style = "rounded-full bg-white border border-purple-200 px-4 py-1.5 text-sm text-purple-900 hover:bg-purple-50";
  // From an out-of-range page, "Previous" goes back to the first page
  const previous = page > pages ? 1 : page - 1;

  const control = (to, label) =>
    hrefFor ? (
      <Link href={hrefFor(to)} className={style}>{label}</Link>
    ) : (
      <button type="button" onClick={() => onPage(to)} className={style}>{label}</button>
    );

  return (
    <nav aria-label="Pagination" className="mt-6 flex items-center justify-center gap-3">
      {page > 1 && control(previous, "← Previous")}
      {page <= pages && <span className="text-sm text-gray-500">Page {page} of {pages}</span>}
      {page < pages && control(page + 1, "Next →")}
    </nav>
  );
}
