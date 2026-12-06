import type { MetadataRoute } from "next";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://mingli-studio.vercel.app";

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  const tabs = [
    "",
    "?tab=personal",
    "?tab=cross",
    "?tab=bazi",
    "?tab=ziwei",
    "?tab=natal",
    "?tab=hd",
    "?tab=kline",
    "?tab=tarot",
    "?tab=tarot&oracle=runes",
    "?tab=liuyao",
    "?tab=tools",
  ];
  return tabs.map((suffix, idx) => ({
    url: `${SITE_URL}/${suffix}`,
    lastModified: now,
    changeFrequency: idx === 0 ? "daily" : "weekly",
    priority: idx === 0 ? 1.0 : 0.85,
  }));
}
