import { describe, expect, it } from "vitest";
import type { StudentProfile, User } from "@prisma/client";
import { sanitizePublicProfile, buildSearchText } from "../privacy";
import { cleanAndValidate, heuristicExtractProfile } from "../ai";
import { rankPublicProfiles } from "../search";
import { studentToJsonLd, studentToMarkdown } from "../llm-format";

function makeDbProfile(
  overrides: Partial<StudentProfile> = {},
  email = "student@example.com"
): StudentProfile & { user: Pick<User, "email"> } {
  return {
    id: "prof_1",
    userId: "user_1",
    slug: "ananya-iyer",
    fullName: "Ananya Iyer",
    school: "National Public School",
    grade: "Grade 12",
    location: "Bengaluru, India",
    headline: "Urban heat island modeling with satellite data",
    bio: "Student researcher studying climate resilience.",
    skills: ["Python", "PyTorch", "GIS"],
    subjects: ["Climate Science", "Data Science & AI"],
    researchProjects: [
      {
        title: "Urban Heat Island Forecasting",
        summary: "Predicted neighborhood heat anomalies using Landsat-9 and GNNs.",
        subject: "Climate Science",
        role: "Lead Researcher",
        mentorshipProgram: "Buildemics 10-Week Research Programme",
        outcomes: "1.4C RMSE across 198 wards",
        url: "https://github.com/example/uhi",
      },
    ],
    links: [{ label: "GitHub", url: "https://github.com/example" }],
    rawResumeText: null,
    rawProjectsInput: null,
    aiModelUsed: "gemini-2.5-flash",
    consentGiven: true,
    consentUpdatedAt: new Date(),
    isPublished: true,
    isBuildemicsResearcher: true,
    researcherCohort: "Summer 2026 Cohort",
    hideSchool: false,
    hideGrade: false,
    hideEmail: true,
    hideLinks: false,
    embedding: [],
    searchText: "",
    createdAt: new Date(),
    updatedAt: new Date(),
    ...overrides,
    user: { email },
  };
}

describe("Privacy and consent enforcement", () => {
  it("returns null when consentGiven is false even if isPublished is true", () => {
    const profile = makeDbProfile({ consentGiven: false, isPublished: true });
    expect(sanitizePublicProfile(profile)).toBeNull();
  });

  it("strips hidden fields (school, grade, email, links) when toggles are enabled", () => {
    const profile = makeDbProfile({
      hideSchool: true,
      hideGrade: true,
      hideEmail: true,
      hideLinks: true,
    });
    const pub = sanitizePublicProfile(profile);
    expect(pub).not.toBeNull();
    expect(pub?.school).toBeNull();
    expect(pub?.grade).toBeNull();
    expect(pub?.email).toBeNull();
    expect(pub?.links).toEqual([]);
  });

  it("omits hidden school from searchText", () => {
    const text = buildSearchText({
      fullName: "Devansh Kulkarni",
      school: "Secret Academy",
      grade: "Grade 10",
      headline: "Speech AI",
      bio: "Bio",
      skills: ["TypeScript"],
      subjects: ["Education Technology"],
      researchProjects: [],
      hideSchool: true,
    });
    expect(text).not.toContain("Secret Academy");
  });
});

describe("Messy resume heuristic extraction", () => {
  it("extracts name, grade, school, skills, projects, and links cleanly", () => {
    const messy = `
      ROHAN MEHTA
      Dhirubhai Ambani International School | Class XI
      GitHub: https://github.com/rohan-ml
      • RetinaLite: Built quantized PyTorch Vision Transformer for diabetic retinopathy screening on Raspberry Pi
      Skills: Python, PyTorch, Computer Vision, React
    `;
    const extracted = heuristicExtractProfile(messy);
    expect(extracted.fullName).toBe("ROHAN MEHTA");
    expect(extracted.grade).toBe("Grade 11");
    expect(extracted.school).toContain("Dhirubhai Ambani International School");
    expect(extracted.skills).toEqual(
      expect.arrayContaining(["Python", "PyTorch", "Computer Vision", "React"])
    );
    expect(extracted.links[0]?.url).toBe("https://github.com/rohan-ml");
    expect(extracted.researchProjects.length).toBeGreaterThan(0);
    expect(extracted.skills).not.toContain("R");
  });

  it("normalizes LLM JSON with null fields and un-prefixed URLs without falling back", () => {
    const messyLlmJson = {
      fullName: "Harmit Jetani",
      school: null,
      grade: null,
      location: "Bengaluru, India",
      headline: "Full-stack student builder working on AI tools",
      bio: "Building full-stack web apps with React, Next.js, and PostgreSQL.",
      skills: ["TypeScript", "Next.js", "PostgreSQL"],
      subjects: ["Data Science & AI"],
      researchProjects: [
        {
          title: "Buildemics Directory",
          summary: "Built an LLM-indexable student directory.",
          subject: "Data Science & AI",
          role: "Creator",
          mentorshipProgram: null,
          outcomes: null,
          url: "github.com/Harmit07/Buildemics",
        },
      ],
      links: [{ label: "GitHub", url: "github.com/Harmit07" }],
    };

    const cleaned = cleanAndValidate(messyLlmJson, "", "Fallback");
    expect(cleaned.headline).toBe("Full-stack student builder working on AI tools");
    expect(cleaned.school).toBe("");
    expect(cleaned.researchProjects[0]?.url).toBe("https://github.com/Harmit07/Buildemics");
    expect(cleaned.links[0]?.url).toBe("https://github.com/Harmit07");
  });
});

describe("Semantic directory ranking and featured priority", () => {
  it("places Buildemics Researchers first when browsing without a query", async () => {
    const nonFeatured = makeDbProfile({
      id: "prof_2",
      slug: "zara-nair",
      fullName: "Zara Nair",
      isBuildemicsResearcher: false,
      researcherCohort: null,
    });
    const featured = makeDbProfile({
      id: "prof_1",
      slug: "ananya-iyer",
      fullName: "Ananya Iyer",
      isBuildemicsResearcher: true,
    });

    const ranked = await rankPublicProfiles([nonFeatured, featured], {});
    expect(ranked.map((r) => r.slug)).toEqual(["ananya-iyer", "zara-nair"]);
  });

  it("matches semantic query 'students who did climate research' across related terms", async () => {
    const solarStudent = makeDbProfile({
      id: "prof_solar",
      slug: "sanaaya-patel",
      fullName: "Sanaaya Patel",
      headline: "Solar microgrid load forecasting and battery optimization",
      subjects: ["Civil & Environmental Engineering"],
      skills: ["Python", "XGBoost"],
      researchProjects: [
        {
          title: "SunDispatch",
          summary: "Cut diesel backup using solar irradiance forecasts.",
          subject: "Civil & Environmental Engineering",
          role: "Author",
        },
      ],
      isBuildemicsResearcher: false,
    });

    const astroStudent = makeDbProfile({
      id: "prof_astro",
      slug: "ishaan-verma",
      fullName: "Ishaan Verma",
      headline: "Exoplanet transit photometry using TESS light curves",
      bio: "Astrophysics student studying exoplanets and stellar photometry.",
      subjects: ["Astrophysics & Physics"],
      skills: ["Astropy", "Bayesian Inference"],
      researchProjects: [
        {
          title: "TESS TransitVet",
          summary: "Detrended stellar variability to flag eclipsing binaries.",
          subject: "Astrophysics & Physics",
          role: "Researcher",
        },
      ],
      isBuildemicsResearcher: false,
    });

    const ranked = await rankPublicProfiles([astroStudent, solarStudent], {
      q: "students who did climate research",
    });
    expect(ranked.map((r) => r.slug)).toContain("sanaaya-patel");
    expect(ranked.map((r) => r.slug)).not.toContain("ishaan-verma");
  });
});

describe("LLM indexing formatters", () => {
  it("generates schema.org Person JSON-LD and Markdown respecting privacy", () => {
    const pub = sanitizePublicProfile(makeDbProfile({ hideSchool: true, hideEmail: true }))!;
    const jsonLd = studentToJsonLd(pub, "https://directory.buildemics.com");
    expect(jsonLd["@type"]).toBe("Person");
    expect(jsonLd.award).toContain("Buildemics Researcher");
    expect("affiliation" in jsonLd).toBe(false);
    expect("email" in jsonLd).toBe(false);

    const md = studentToMarkdown(pub, "https://directory.buildemics.com");
    expect(md).toContain("# Ananya Iyer");
    expect(md).toContain("## Research & Projects");
    expect(md).not.toContain("National Public School");
  });
});
