// Items are selected unless the shopper unticked them
export const isSelected = (item) => item.selected !== false;

export function summarize(items) {
  const selectedItems = items.filter(isSelected);
  return {
    items,
    selectedItems,
    itemCount: items.reduce((n, i) => n + i.qty, 0),
    total: selectedItems.reduce((n, i) => n + i.qty * i.price, 0),
  };
}

// Copies today's name, price and photo onto the saved items.
// An item whose product is gone is left as it was; the order will refuse it.
export function withCurrentProducts(items, products) {
  const byId = new Map(products.map((p) => [p.id, p]));
  return items.map((i) => {
    const p = byId.get(i.productId);
    return p ? { ...i, name: p.name, price: p.price, imageUrl: p.imageUrl } : i;
  });
}

// Pass null as the id to change every item
export const withSelection = (items, productId, selected) =>
  items.map((i) => (productId === null || i.productId === productId ? { ...i, selected } : i));
