import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { setSessionCookie } from "@/lib/auth";
import { seedDatabase } from "@/lib/seed-data";

export async function POST(request: Request) {
  try {
    const body = (await request.json().catch(() => ({}))) as { type?: string };
    const accountType = body.type === "admin" ? "admin" : "student";

    await seedDatabase(false);

    const email =
      accountType === "admin" ? "admin@buildemics.org" : "demo@buildemics.org";
    let user = await prisma.user.findUnique({ where: { email } });

    if (!user) {
      await seedDatabase(true);
      user = await prisma.user.findUnique({ where: { email } });
    }

    if (!user) {
      return NextResponse.json(
        { error: "Demo account could not be initialized." },
        { status: 500 }
      );
    }

    await setSessionCookie({
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
    });

    return NextResponse.json({
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
      },
    });
  } catch (error) {
    console.error("Demo login error:", error);
    return NextResponse.json(
      { error: "Database connection failed. Ensure DATABASE_URL is configured." },
      { status: 500 }
    );
  }
}
