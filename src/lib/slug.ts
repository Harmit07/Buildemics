import { prisma } from "./prisma";

export function slugifyName(name: string): string {
  const base = name
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 48);

  return base || "student-researcher";
}

export async function ensureUniqueSlug(
  name: string,
  excludeProfileId?: string
): Promise<string> {
  const base = slugifyName(name);
  let candidate = base;
  let counter = 2;

  while (true) {
    const existing = await prisma.studentProfile.findUnique({
      where: { slug: candidate },
      select: { id: true },
    });

    if (!existing || existing.id === excludeProfileId) {
      return candidate;
    }

    candidate = `${base}-${counter}`;
    counter += 1;
  }
}
