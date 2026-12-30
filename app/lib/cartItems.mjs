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

// Pass null as the id to change every item
export const withSelection = (items, productId, selected) =>
  items.map((i) => (productId === null || i.productId === productId ? { ...i, selected } : i));
