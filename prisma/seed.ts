import { prisma } from "../src/lib/prisma";
import { seedDatabase } from "../src/lib/seed-data";

async function main() {
  const result = await seedDatabase(true);
  console.log(`Seeded Buildemics student directory:`, result);
}

main()
  .catch((error) => {
    console.error("Seed failed:", error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
