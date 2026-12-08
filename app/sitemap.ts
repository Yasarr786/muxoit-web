import { MetadataRoute } from "next";
import { TOOL_LIST } from "@/lib/tools";

export default function sitemap(): MetadataRoute.Sitemap {
  const base = process.env.NEXT_PUBLIC_SITE_URL || "https://vercel.app";
  const staticRoutes = ["", "/about", "/privacy", "/terms", "/contact"].map((route) => ({
    url: `${base}${route}`,
    lastModified: new Date(),
  }));
  const toolRoutes = TOOL_LIST.map((t) => ({
    url: `${base}/tools/${t.slug}`,
    lastModified: new Date(),
  }));
  return [...staticRoutes, ...toolRoutes];
}
