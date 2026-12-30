// Whole percent off, or 0 when there is no discount
export function discountPercent(price, oldPrice) {
  const now = Number(price);
  const before = Number(oldPrice || 0);
  return before > now ? Math.round((1 - now / before) * 100) : 0;
}

// The discounted products, biggest discount first
export const flashSale = (products, limit) =>
  products
    .map((p) => ({ p, off: discountPercent(p.price, p.old_price) }))
    .filter(({ off }) => off > 0)
    .sort((a, b) => b.off - a.off)
    .slice(0, limit)
    .map(({ p }) => p);

export const rupees = (amount) => "Rs. " + Number(amount).toLocaleString("en-IN");
