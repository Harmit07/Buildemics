import type { MetadataRoute } from "next";
import { prisma } from "@/lib/prisma";
import { getSiteUrl } from "@/lib/auth";
import { seedDatabase } from "@/lib/seed-data";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const siteUrl = getSiteUrl();
  const baseEntries: MetadataRoute.Sitemap = [
    {
      url: siteUrl,
      lastModified: new Date(),
      changeFrequency: "daily",
      priority: 1,
    },
    {
      url: `${siteUrl}/for-ai`,
      lastModified: new Date(),
      changeFrequency: "weekly",
      priority: 0.7,
    },
  ];

  try {
    await seedDatabase(false);
    const profiles = await prisma.studentProfile.findMany({
      where: { consentGiven: true, isPublished: true },
      select: { slug: true, updatedAt: true, isBuildemicsResearcher: true },
      orderBy: [{ isBuildemicsResearcher: "desc" }, { updatedAt: "desc" }],
    });

    const studentEntries: MetadataRoute.Sitemap = profiles.map((p) => ({
      url: `${siteUrl}/students/${p.slug}`,
      lastModified: p.updatedAt,
      changeFrequency: "weekly",
      priority: p.isBuildemicsResearcher ? 0.9 : 0.8,
    }));

    return [...baseEntries, ...studentEntries];
  } catch {
    return baseEntries;
  }
}
