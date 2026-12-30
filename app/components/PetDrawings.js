// Each drawing has a seat line. CSS puts that line on top of the letters.
export function CatSitting({ className = "heading-pet heading-cat", coat = "#f39c4a", dark = "#d4702a", tail = "#e8893a" }) {
  return (
    <svg viewBox="0 0 120 140" className={className} aria-hidden="true">
      <g data-part="tail">
        <path d="M84 92c17 0 20 13 14 24-4 8 0 14 7 13" fill="none" stroke={tail} strokeWidth="9" strokeLinecap="round" />
        <path d="M100 126.5c1 2 3 2.7 5 2.5" fill="none" stroke="#fff4e4" strokeWidth="9" strokeLinecap="round" />
      </g>
      <path d="M33 98c-5-26 6-46 27-46s34 20 29 46z" fill={coat} />
      <path d="M47 98c-3-19 3-31 13-31s16 12 13 31z" fill="#fff4e4" />
      <path d="M35 77l9 2M34 86l9 1M85 77l-8 2M87 86l-9 1" stroke={dark} strokeWidth="3.5" strokeLinecap="round" />
      <g data-part="head">
        <path d="M34 31L33 7c0-3 3-4 5-2l15 13zM86 31l1-24c0-3-3-4-5-2L67 18z" fill={coat} />
        <path d="M39 22l-.5-9 8 7zM81 22l.5-9-8 7z" fill="#f7b8a8" />
        <ellipse cx="60" cy="37" rx="30" ry="24" fill={coat} />
        <path d="M60 14v9M51 15.5l2 7M69 15.5l-2 7" stroke={dark} strokeWidth="3.5" strokeLinecap="round" />
        <ellipse cx="60" cy="47" rx="14" ry="10.5" fill="#fff4e4" />
        <g data-part="eyes" fill="#26132b">
          <ellipse cx="47" cy="36" rx="4" ry="5" /><ellipse cx="73" cy="36" rx="4" ry="5" />
          <circle cx="48.5" cy="34" r="1.4" fill="#fff" /><circle cx="74.5" cy="34" r="1.4" fill="#fff" />
        </g>
        <path d="M56.5 42h7L60 46z" fill="#d9626b" />
        <path d="M60 46c0 5-6 5-7 2M60 46c0 5 6 5 7 2" fill="none" stroke="#26132b" strokeWidth="1.8" strokeLinecap="round" />
        <path d="M40 45l-14-2M40 49l-13 3M80 45l14-2M80 49l13 3" stroke="#8a4a1c" strokeWidth="1.3" strokeLinecap="round" />
      </g>
      <ellipse cx="50" cy="97" rx="9" ry="6" fill="#fff4e4" /><ellipse cx="70" cy="97" rx="9" ry="6" fill="#fff4e4" />
    </svg>
  );
}

export function DogPeeking({ className = "heading-pet heading-dog", coat = "#e9b264", ears = "#b9763a" }) {
  return (
    <svg viewBox="0 0 140 120" className={className} aria-hidden="true">
      <g data-part="head">
        <path d="M32 100C28 48 42 14 70 14s42 34 38 86z" fill={coat} />
        <path d="M70 16c-9 0-9 24-8 38h16c1-14 1-38-8-38z" fill="#fbe6c2" />
        <g data-part="ear"><path d="M43 24C24 22 13 42 16 64c2 13 15 12 20 1 5-12 12-24 7-41z" fill={ears} /></g>
        <path d="M97 24c19-2 30 18 27 40-2 13-15 12-20 1-5-12-12-24-7-41z" fill={ears} />
        <g data-part="eyes" fill="#26132b">
          <circle cx="53" cy="49" r="5" /><circle cx="87" cy="49" r="5" />
          <circle cx="54.8" cy="47" r="1.6" fill="#fff" /><circle cx="88.8" cy="47" r="1.6" fill="#fff" />
        </g>
        <path d="M46 39c3-3 7-3 10-1M84 38c3-2 7-2 10 1" fill="none" stroke={ears} strokeWidth="2.5" strokeLinecap="round" />
        <path d="M63 80h14v9a7 7 0 0 1-14 0z" fill="#ee7f88" />
        <ellipse cx="70" cy="70" rx="21" ry="15" fill="#fbe6c2" />
        <ellipse cx="70" cy="62" rx="8" ry="5.5" fill="#26132b" />
        <path d="M70 67v6M57 74c4 6 11 5 13-1 2 6 9 7 13 1" fill="none" stroke="#26132b" strokeWidth="2.2" strokeLinecap="round" />
      </g>
      {[24, 116].map((x) => (
        <g key={x}>
          <rect x={x - 14} y="90" width="28" height="25" rx="12.5" fill="#fbe6c2" stroke="#d99f50" strokeWidth="2" />
          <path d={`M${x - 5} 105v7M${x + 5} 105v7`} stroke="#d99f50" strokeWidth="2.2" strokeLinecap="round" />
        </g>
      ))}
    </svg>
  );
}

export function Bird({ className = "heading-pet heading-bird", body, wing, belly }) {
  return (
    <svg viewBox="0 0 80 80" className={className} aria-hidden="true">
      <path d="M35 66v10M45 66v10M31 77h8M41 77h8" stroke="#d97a1e" strokeWidth="3" strokeLinecap="round" />
      <g data-part="hop">
        <path d="M58 50l17 12-20 3z" fill={wing} />
        <path d="M14 34C14 18 26 9 38 9c16 0 26 13 26 31 0 17-10 28-25 28S14 54 14 34z" fill={body} />
        <path d="M17 42c6-6 17-3 20 7 2 8 0 15-4 18C23 64 17 54 17 42z" fill={belly} />
        <path d="M37 10c-2-5 1-8 4-9M41 10c1-4 4-5 7-5" fill="none" stroke={wing} strokeWidth="3" strokeLinecap="round" />
        <path d="M15 27L3 32l12 5z" fill="#f59a23" />
        <g data-part="eyes" fill="#26132b"><circle cx="26" cy="27" r="3.8" /><circle cx="24.8" cy="25.6" r="1.2" fill="#fff" /></g>
        <g data-part="wing"><path d="M42 34c14-2 21 7 20 20-13 3-23-5-20-20z" fill={wing} /></g>
      </g>
    </svg>
  );
}

export function CatSleeping({ className }) {
  return (
    <svg viewBox="0 0 120 62" className={className} aria-hidden="true">
      <g data-part="body">
        <path d="M22 60C14 30 40 10 70 10c28 0 44 20 42 50z" fill="#f39c4a" />
        <path d="M66 11l-2 13M80 13l-4 12M94 20l-7 10" stroke="#d4702a" strokeWidth="4" strokeLinecap="round" />
      </g>
      <path d="M108 50c4 12-20 9-52 7" fill="none" stroke="#e8893a" strokeWidth="9" strokeLinecap="round" />
      <path d="M58 57.2l-4-.2" stroke="#fff4e4" strokeWidth="9" strokeLinecap="round" />
      <path d="M10 34L9 17c0-3 3-4 5-2l12 10zM50 34l1-17c0-3-3-4-5-2L34 25z" fill="#f39c4a" />
      <ellipse cx="30" cy="42" rx="24" ry="19" fill="#f39c4a" />
      <path d="M30 24v7M23 25.5l1.5 5.5M37 25.5L35.5 31" stroke="#d4702a" strokeWidth="3" strokeLinecap="round" />
      <ellipse cx="30" cy="50" rx="11" ry="8" fill="#fff4e4" />
      <path d="M15 41c2 3 6 3 8 0M37 41c2 3 6 3 8 0M30 49c0 4-5 4-6 1M30 49c0 4 5 4 6 1" fill="none" stroke="#26132b" strokeWidth="1.9" strokeLinecap="round" />
      <path d="M27 45.5h6l-3 3.5z" fill="#d9626b" />
    </svg>
  );
}
