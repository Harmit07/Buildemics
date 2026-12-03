import { ImageResponse } from "next/og";
import fs from "node:fs";
import path from "node:path";
import { prisma } from "@/lib/prisma";
import { sanitizePublicProfile } from "@/lib/privacy";

function getLogoDataUrl(): string | null {
  try {
    const file = fs.readFileSync(path.join(process.cwd(), "public", "logo.png"));
    return `data:image/png;base64,${file.toString("base64")}`;
  } catch {
    return null;
  }
}

export const runtime = "nodejs";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function OpenGraphImage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const raw = await prisma.studentProfile.findUnique({
    where: { slug },
    include: { user: { select: { email: true } } },
  });
  const student = raw ? sanitizePublicProfile(raw) : null;
  const logoUrl = getLogoDataUrl();

  if (!student) {
    return new ImageResponse(
      (
        <div
          style={{
            height: "100%",
            width: "100%",
            display: "flex",
            flexDirection: "column",
            justifyContent: "center",
            padding: "64px",
            backgroundColor: "#F1F5F6",
            color: "#252829",
            fontFamily: "sans-serif",
          }}
        >
          <div style={{ fontSize: 32, fontWeight: 700, color: "#5C1FD0" }}>
            Buildemics Student Public Directory
          </div>
          <div style={{ fontSize: 52, fontWeight: 800, marginTop: 16 }}>
            Student Research &amp; Projects
          </div>
        </div>
      ),
      size
    );
  }

  const meta = [student.grade, student.school].filter(Boolean).join(" · ");
  const topSkills = student.skills.slice(0, 5);

  return new ImageResponse(
    (
      <div
        style={{
          height: "100%",
          width: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "56px 64px",
          backgroundColor: "#F1F5F6",
          color: "#252829",
          fontFamily: "sans-serif",
          borderTop: "14px solid #5C1FD0",
        }}
      >
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
            {logoUrl ? (
              <img
                src={logoUrl}
                alt=""
                width={44}
                height={44}
                style={{ width: 44, height: 44, borderRadius: 12 }}
              />
            ) : (
              <div
                style={{
                  width: 44,
                  height: 44,
                  borderRadius: 12,
                  background: "linear-gradient(135deg, #BA8CEE 0%, #2F1AA3 100%)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  color: "#FFFFFF",
                  fontWeight: 800,
                  fontSize: 22,
                }}
              >
                B
              </div>
            )}
            <div style={{ fontSize: 24, fontWeight: 700, color: "#252829" }}>
              Buildemics Student Directory
            </div>
          </div>

          {student.isBuildemicsResearcher && (
            <div
              style={{
                backgroundColor: "#5C1FD0",
                color: "#FFFFFF",
                padding: "10px 20px",
                borderRadius: 999,
                fontSize: 20,
                fontWeight: 700,
              }}
            >
              ★ Buildemics Researcher
            </div>
          )}
        </div>

        <div
          style={{
            display: "flex",
            flexDirection: "column",
            backgroundColor: "#FFFFFF",
            borderRadius: 28,
            padding: "40px 44px",
            border: "2px solid #E2E0EC",
          }}
        >
          <div style={{ fontSize: 54, fontWeight: 800, color: "#252829", lineHeight: 1.1 }}>
            {student.fullName}
          </div>
          {meta && (
            <div style={{ fontSize: 24, color: "#5C1FD0", fontWeight: 600, marginTop: 10 }}>
              {meta}
            </div>
          )}
          <div
            style={{
              fontSize: 28,
              color: "#3F454D",
              marginTop: 18,
              lineHeight: 1.35,
            }}
          >
            {student.headline || student.bio}
          </div>

          <div style={{ display: "flex", flexWrap: "wrap", gap: 10, marginTop: 26 }}>
            {topSkills.map((skill) => (
              <div
                key={skill}
                style={{
                  backgroundColor: "#F4F2FF",
                  color: "#2F1AA3",
                  padding: "8px 16px",
                  borderRadius: 10,
                  fontSize: 20,
                  fontWeight: 600,
                }}
              >
                {skill}
              </div>
            ))}
          </div>
        </div>

        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            fontSize: 20,
            color: "#525866",
          }}
        >
          <div>
            {student.researchProjects.length}{" "}
            {student.researchProjects.length === 1 ? "Research Project" : "Research Projects"}
          </div>
          <div>buildemics.com</div>
        </div>
      </div>
    ),
    size
  );
}
