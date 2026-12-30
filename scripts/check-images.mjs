// Lists the files in public/images that no product or pet row points to.
//   npm run check-images              report only
//   npm run check-images -- --delete  remove the unused ones
import { createClient } from "@supabase/supabase-js";
import { readdir, unlink } from "node:fs/promises";

const { NEXT_PUBLIC_SUPABASE_URL: url, NEXT_PUBLIC_SUPABASE_ANON_KEY: key } = process.env;
if (!url || !key) {
  console.error("Add your Supabase URL and anon key to .env.local first.");
  process.exit(1);
}
const supabase = createClient(url, key);

async function imageUrls(table) {
  const urls = [];
  for (let from = 0; ; from += 500) {
    const { data, error } = await supabase.from(table).select("image_url").order("id").range(from, from + 499);
    if (error) throw new Error(`${table}: ${error.message}`);
    urls.push(...data.map((row) => row.image_url).filter(Boolean));
    if (data.length < 500) return urls;
  }
}

const decode = (value) => {
  try {
    return decodeURIComponent(value);
  } catch {
    return value;
  }
};

const used = [...(await imageUrls("products")), ...(await imageUrls("pets"))].map((u) => decode(u.split(/[?#]/)[0]));
const folder = new URL("../public/images/", import.meta.url);
const files = await readdir(folder).catch(() => []);
const unused = files.filter((file) => !used.some((u) => u === "images/" + file || u.endsWith("/images/" + file)));

for (const file of files) console.log(unused.includes(file) ? "unused " : "IN USE ", file);
console.log(`\n${files.length - unused.length} in use, ${unused.length} unused`);

if (process.argv.includes("--delete")) {
  // No rows at all more likely means the wrong project than an empty shop
  if (!used.length) {
    console.error("No image addresses found in the database. Nothing was deleted.");
    process.exit(1);
  }
  for (const file of unused) await unlink(new URL(encodeURIComponent(file), folder));
  console.log(`Deleted ${unused.length} unused files.`);
}
