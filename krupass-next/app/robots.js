export default function robots() {
  return {
    rules: { userAgent: "*", allow: "/", disallow: ["/admin", "/api"] },
    sitemap: "https://krupass-learn.vercel.app/sitemap.xml",
  };
}