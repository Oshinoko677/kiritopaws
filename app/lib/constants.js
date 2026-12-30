export const CATEGORIES = ["Dogs", "Cats", "Fish", "Birds", "Accessories"];
export const PET_TYPES = ["Dog", "Cat", "Bird", "Rabbit", "Other"];
export const PET_EMOJI = { Dog: "🐶", Cat: "🐱", Bird: "🐦", Rabbit: "🐰", Other: "🐾" };
export const PRODUCT_SORTS = [
  { value: "", label: "Featured", column: "id", ascending: true },
  { value: "popular", label: "Most popular", column: "sold", ascending: false },
  { value: "rating", label: "Top rated", column: "rating", ascending: false },
  { value: "price-low", label: "Price: low to high", column: "price", ascending: true },
  { value: "price-high", label: "Price: high to low", column: "price", ascending: false },
];
