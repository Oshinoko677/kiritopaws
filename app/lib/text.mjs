// "coco" reads "Coco". Letters already typed in capitals are kept.
export const titleCase = (value) => String(value ?? "").trim().replace(/(^|\s)\p{L}/gu, (match) => match.toUpperCase());

// What someone typed, or "" when it holds no words, such as "--"
export const meaningful = (value) => (/[\p{L}\d]/u.test(String(value ?? "")) ? String(value).trim() : "");
