import { SITE_URL } from "./lib/site";

export default function robots() {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/admin", "/cart", "/checkout", "/orders", "/my-pets", "/my-adoption-requests", "/notifications", "/reset-password"],
    },
    sitemap: new URL("/sitemap.xml", SITE_URL).href,
  };
}
