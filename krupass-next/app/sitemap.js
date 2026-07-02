export default function sitemap() {
  const baseUrl = "https://krupass-learn.vercel.app";
  const routes = [
    { url: "/", changeFrequency: "monthly", priority: 1 },
    { url: "/login", changeFrequency: "yearly", priority: 0.5 },
    { url: "/register", changeFrequency: "yearly", priority: 0.5 },
    { url: "/dashboard", changeFrequency: "daily", priority: 0.8 },
    { url: "/quiz", changeFrequency: "weekly", priority: 0.7 },
    { url: "/mock-exam", changeFrequency: "weekly", priority: 0.7 },
    { url: "/planner", changeFrequency: "weekly", priority: 0.6 },
    { url: "/recommendation", changeFrequency: "daily", priority: 0.6 },
    { url: "/dashboard-analysis", changeFrequency: "daily", priority: 0.6 },
  ];
  return routes.map((r) => ({ ...r, url: baseUrl + r.url, lastModified: new Date() }));
}