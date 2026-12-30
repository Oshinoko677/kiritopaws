import { run, supabase } from "./lib/supabase";
import { SITE_URL } from "./lib/site";

export const dynamic = "force-dynamic";

export default async function sitemap() {
  const paths = ["/", "/products", "/adopt"];
  try {
    // Newest 1000 of each, which is the most one query returns
    const [products, pets] = await Promise.all([
      run(supabase.from("products").select("id").order("id", { ascending: false }).limit(1000)),
      run(supabase.from("pets").select("id").eq("adopted", false).order("id", { ascending: false }).limit(1000)),
    ]);
    paths.push(...products.map((p) => "/products/" + p.id), ...pets.map((p) => "/adopt/" + p.id));
  } catch (error) {
    console.warn("Sitemap: could not load listings:", error.message);
  }
  return paths.map((path) => ({ url: new URL(path, SITE_URL).href }));
}
