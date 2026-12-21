import type { MetadataRoute } from "next";

const siteUrl = "https://www.ainexusconsulting.co.za";


export default function sitemap(): MetadataRoute.Sitemap {
  return [
    {
      url: siteUrl,
      changeFrequency: "weekly",
      priority: 1,
    },
    {
      url: `${siteUrl}/insights`,
      changeFrequency: "monthly",
      priority: 0.6,
    },
    {
      url: `${siteUrl}/insights/popia-first-ai`,
      changeFrequency: "monthly",
      priority: 0.5,
    },
  ];
}
