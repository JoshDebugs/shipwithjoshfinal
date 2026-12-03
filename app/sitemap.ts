import type { MetadataRoute } from "next";
import { projects } from "@/lib/data/projects";
import { labProjects } from "@/lib/data/ai-projects";
import { SITE_URL } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: SITE_URL, changeFrequency: "monthly", priority: 1 },
    { url: `${SITE_URL}/life`, changeFrequency: "monthly", priority: 0.9 },
    ...projects.map((p) => ({ url: `${SITE_URL}/work/${p.id}`, changeFrequency: "monthly" as const, priority: 0.8 })),
    ...labProjects.map((p) => ({ url: `${SITE_URL}/lab/${p.id}`, changeFrequency: "monthly" as const, priority: 0.5 })),
    { url: `${SITE_URL}/now`, changeFrequency: "monthly", priority: 0.6 },
    { url: `${SITE_URL}/roadmap`, changeFrequency: "monthly", priority: 0.4 },
  ];
}
