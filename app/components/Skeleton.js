const times = (count, draw) => Array.from({ length: count }, (_, index) => draw(index));
const Bar = ({ className }) => <div className={`skeleton ${className}`} />;

const SHAPES = {
  cards: (count = 8) => (
    <div className="store-grid mt-6">
      {times(count, (i) => (
        <div key={i} className="store-card">
          <Bar className="store-card-image rounded-none" />
          <div className="space-y-3 p-4"><Bar className="h-4 w-4/5" /><Bar className="h-4 w-2/5" /><Bar className="h-9 w-full rounded-full" /></div>
        </div>
      ))}
    </div>
  ),
  list: (count = 3) => (
    <div className="mt-6 space-y-4">
      {times(count, (i) => (
        <div key={i} className="store-panel space-y-3 p-5"><Bar className="h-5 w-1/3" /><Bar className="h-4 w-4/5" /><Bar className="h-4 w-1/2" /></div>
      ))}
    </div>
  ),
  detail: () => (
    <div className="store-panel mt-8 grid gap-6 p-4 md:grid-cols-2 md:p-6">
      <Bar className="aspect-4/3 w-full rounded-xl" />
      <div className="space-y-4"><Bar className="h-4 w-1/4" /><Bar className="h-9 w-3/4" /><Bar className="h-8 w-1/3" /><Bar className="h-4 w-full" /><Bar className="h-4 w-5/6" /><Bar className="h-11 w-full rounded-full" /></div>
    </div>
  ),
  form: () => (
    <div className="store-panel space-y-5 p-6">
      <Bar className="h-6 w-1/3" />
      {times(3, (i) => <div key={i} className="space-y-2"><Bar className="h-4 w-1/4" /><Bar className="h-11 w-full" /></div>)}
      <Bar className="h-11 w-full rounded-full" />
    </div>
  ),
  rows: (count = 6) => (
    <div className="store-panel mt-2 space-y-5 p-5">
      {times(count, (i) => <div key={i} className="flex gap-6"><Bar className="h-5 w-1/6" /><Bar className="h-5 flex-1" /><Bar className="h-5 w-1/6" /></div>)}
    </div>
  ),
  home: () => (
    <>
      <Bar className="h-80 w-full rounded-2xl" />
      <Bar className="mt-10 h-9 w-56" />
      {SHAPES.cards(4)}
    </>
  ),
};

// Grey shapes in the layout of what is loading. The label is read aloud, not shown.
export default function Skeleton({ kind, count, label = "Loading" }) {
  return (
    <>
      <div aria-hidden="true">{SHAPES[kind](count)}</div>
      <p role="status" className="sr-only">{label}...</p>
    </>
  );
}

function kindFor(pathname) {
  if (pathname === "/") return "home";
  if (/^\/(products|adopt|my-pets|pets-found-home)$/.test(pathname)) return "cards";
  if (/^\/products\/[^/]+$|^\/adopt\/\d+$/.test(pathname)) return "detail";
  if (/^\/(orders|notifications|my-adoption-requests|cart)$/.test(pathname)) return "list";
  return "form";
}

export function PageSkeleton({ pathname }) {
  const kind = kindFor(pathname);
  const narrow = kind === "list" || kind === "form";
  return (
    <main className={"store-shell store-directory" + (narrow ? " store-narrow" : "")}>
      {["cards", "list"].includes(kind) && <Bar className="h-9 w-56" />}
      <Skeleton kind={kind} />
    </main>
  );
}
