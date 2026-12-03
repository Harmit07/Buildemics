"use client";

import { useState } from "react";
import Link from "next/link";
import {
  Sparkles,
  Upload,
  Eye,
  EyeOff,
  Plus,
  Trash2,
  CheckCircle2,
  Lock,
  Globe,
  Award,
  ExternalLink,
  Wand2,
} from "lucide-react";
import type {
  ExtractedProfilePayload,
  PublicStudentSearchResult,
  ResearchProject,
  SessionUser,
  StudentLink,
} from "@/lib/types";
import { StudentCard } from "./StudentCard";
import { ShareButton } from "./ShareButton";

interface InitialProfileData {
  id: string;
  slug: string;
  fullName: string;
  school: string;
  grade: string;
  location: string;
  headline: string;
  bio: string;
  skills: string[];
  subjects: string[];
  researchProjects: ResearchProject[];
  links: StudentLink[];
  consentGiven: boolean;
  isPublished: boolean;
  isBuildemicsResearcher: boolean;
  researcherCohort: string | null;
  hideSchool: boolean;
  hideGrade: boolean;
  hideEmail: boolean;
  hideLinks: boolean;
  aiModelUsed: string | null;
  rawProjectsInput: string | null;
}

interface ProfileStudioProps {
  user: SessionUser;
  initialProfile: InitialProfileData;
}

const SAMPLE_MESSY_INPUT = `AARAV SHARMA | Class XI (Grade 11) | National Public School Koramangala, Bengaluru
Email: aarav.sharma@example.com | GitHub: https://github.com/aarav-builds

SUMMARY
High school student passionate about climate telemetry, air-quality sensors, and machine learning for urban public health.

RESEARCH & PROJECTS
1. BreathMap Bengaluru — Buildemics 10-Week Research Programme (Mentored by PhD Scholar)
- Deployed 6 low-cost PMS5003 particulate matter + ESP32 nodes near school bus corridors
- Trained an XGBoost spatial interpolation model on PM2.5, humidity, and traffic density (R^2 = 0.86)
- Repo: https://github.com/aarav-builds/breathmap-blr

2. LeafGuard CV - Plant Disease Triage App
- Fine-tuned MobileNetV3 in PyTorch for offline tomato blight detection on Android
- Skills used: Python, PyTorch, XGBoost, ESP32, C++, FastAPI, React, GIS`;

export function ProfileStudio({ user, initialProfile }: ProfileStudioProps) {
  const [slug, setSlug] = useState(initialProfile.slug);
  const [fullName, setFullName] = useState(initialProfile.fullName);
  const [school, setSchool] = useState(initialProfile.school);
  const [grade, setGrade] = useState(initialProfile.grade);
  const [location, setLocation] = useState(initialProfile.location);
  const [headline, setHeadline] = useState(initialProfile.headline);
  const [bio, setBio] = useState(initialProfile.bio);
  const [skills, setSkills] = useState<string[]>(initialProfile.skills);
  const [subjects, setSubjects] = useState<string[]>(initialProfile.subjects);
  const [researchProjects, setResearchProjects] = useState<ResearchProject[]>(
    initialProfile.researchProjects
  );
  const [links, setLinks] = useState<StudentLink[]>(initialProfile.links);

  // Consent & Publish
  const [consentGiven, setConsentGiven] = useState(initialProfile.consentGiven);
  const [isPublished, setIsPublished] = useState(initialProfile.isPublished);

  // Per-field Privacy Controls
  const [hideSchool, setHideSchool] = useState(initialProfile.hideSchool);
  const [hideGrade, setHideGrade] = useState(initialProfile.hideGrade);
  const [hideEmail, setHideEmail] = useState(initialProfile.hideEmail);
  const [hideLinks, setHideLinks] = useState(initialProfile.hideLinks);

  // Upload & AI extraction state
  const [resumeFile, setResumeFile] = useState<File | null>(null);
  const [projectFiles, setProjectFiles] = useState<File[]>([]);
  const [projectsText, setProjectsText] = useState(
    initialProfile.rawProjectsInput ?? ""
  );
  const [aiModelUsed, setAiModelUsed] = useState(initialProfile.aiModelUsed);
  const [extracting, setExtracting] = useState(false);

  // Editor tag inputs
  const [newSkill, setNewSkill] = useState("");
  const [newSubject, setNewSubject] = useState("");

  // Save status
  const [saving, setSaving] = useState(false);
  const [statusMessage, setStatusMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");

  const isLive = consentGiven && isPublished;

  const previewStudent: PublicStudentSearchResult = {
    id: initialProfile.id,
    slug,
    fullName: fullName || user.name,
    school: hideSchool ? null : school || null,
    grade: hideGrade ? null : grade || null,
    email: hideEmail ? null : user.email,
    location,
    headline,
    bio,
    skills,
    subjects,
    researchProjects,
    links: hideLinks ? [] : links,
    isBuildemicsResearcher: initialProfile.isBuildemicsResearcher,
    researcherCohort: initialProfile.researcherCohort,
    updatedAt: new Date().toISOString(),
  };

  async function handleAiExtract() {
    setErrorMessage("");
    setStatusMessage("");
    setExtracting(true);

    try {
      const formData = new FormData();
      if (resumeFile) {
        formData.append("resume", resumeFile);
      }
      for (const pf of projectFiles) {
        formData.append("projectFiles", pf);
      }
      formData.append("projectsText", projectsText);

      const res = await fetch("/api/ai/extract", {
        method: "POST",
        body: formData,
      });
      const data = (await res.json()) as {
        error?: string;
        extracted?: ExtractedProfilePayload;
        modelUsed?: string;
      };

      if (!res.ok || !data.extracted) {
        setErrorMessage(data.error ?? "AI extraction failed.");
        return;
      }

      const ex = data.extracted;
      if (ex.fullName) setFullName(ex.fullName);
      if (ex.school) setSchool(ex.school);
      if (ex.grade) setGrade(ex.grade);
      if (ex.location) setLocation(ex.location);
      if (ex.headline) setHeadline(ex.headline);
      if (ex.bio) setBio(ex.bio);
      if (ex.skills.length > 0) setSkills(ex.skills);
      if (ex.subjects.length > 0) setSubjects(ex.subjects);
      if (ex.researchProjects.length > 0) setResearchProjects(ex.researchProjects);
      if (ex.links.length > 0) setLinks(ex.links);

      setAiModelUsed(data.modelUsed ?? "ai");
      setStatusMessage(
        `AI structured your profile (${data.modelUsed}). Review and edit any field below before publishing.`
      );
    } catch {
      setErrorMessage("Network error while extracting profile.");
    } finally {
      setExtracting(false);
    }
  }

  async function persistProfile(targetPublished: boolean, targetConsent = consentGiven) {
    setErrorMessage("");
    setStatusMessage("");
    setSaving(true);

    try {
      const effectivePublish = targetConsent ? targetPublished : false;
      const res = await fetch("/api/profile", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName,
          school,
          grade,
          location,
          headline,
          bio,
          skills,
          subjects,
          researchProjects,
          links: links.filter((l) => l.label.trim() && l.url.trim()),
          consentGiven: targetConsent,
          isPublished: effectivePublish,
          hideSchool,
          hideGrade,
          hideEmail,
          hideLinks,
        }),
      });

      const data = (await res.json()) as {
        error?: string;
        profile?: { slug: string; consentGiven: boolean; isPublished: boolean };
      };

      if (!res.ok || !data.profile) {
        setErrorMessage(data.error ?? "Could not save profile.");
        return;
      }

      setSlug(data.profile.slug);
      setConsentGiven(data.profile.consentGiven);
      setIsPublished(data.profile.isPublished);

      if (data.profile.consentGiven && data.profile.isPublished) {
        setStatusMessage("Profile saved and published to the public directory!");
      } else if (!data.profile.consentGiven) {
        setStatusMessage(
          "Saved privately. Public directory consent is OFF, so your profile is hidden from everyone."
        );
      } else {
        setStatusMessage("Saved as private draft.");
      }
    } catch {
      setErrorMessage("Network error while saving profile.");
    } finally {
      setSaving(false);
    }
  }

  function handleConsentToggle(checked: boolean) {
    setConsentGiven(checked);
    if (!checked) {
      setIsPublished(false);
    }
    // Persist consent revocation or opt-in immediately so "it can be turned off at any time"
    void persistProfile(checked ? isPublished : false, checked);
  }

  function addSkill() {
    const trimmed = newSkill.trim();
    if (!trimmed || skills.includes(trimmed)) return;
    setSkills((prev) => [...prev, trimmed]);
    setNewSkill("");
  }

  function addSubject() {
    const trimmed = newSubject.trim();
    if (!trimmed || subjects.includes(trimmed)) return;
    setSubjects((prev) => [...prev, trimmed]);
    setNewSubject("");
  }

  function addEmptyProject() {
    setResearchProjects((prev) => [
      ...prev,
      {
        title: "",
        summary: "",
        subject: subjects[0] ?? "Interdisciplinary Research",
        role: "Student Researcher",
        mentorshipProgram: "",
        outcomes: "",
        url: "",
      },
    ]);
  }

  function updateProject(index: number, patch: Partial<ResearchProject>) {
    setResearchProjects((prev) =>
      prev.map((proj, i) => (i === index ? { ...proj, ...patch } : proj))
    );
  }

  function addEmptyLink() {
    setLinks((prev) => [...prev, { label: "", url: "" }]);
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
      {/* Top Page Title & Status */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-ink sm:text-3xl">
            Student Profile Studio
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Signed in as <strong className="text-ink">{user.email}</strong>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {initialProfile.isBuildemicsResearcher && (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-spark to-deep px-3 py-1.5 text-xs font-semibold text-white">
              <Award className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Buildemics Researcher</span>
            </span>
          )}
          {isLive ? (
            <>
              <Link
                href={`/students/${slug}`}
                className="inline-flex min-h-10 items-center gap-1.5 rounded-xl bg-lavender px-3.5 py-2 text-sm font-semibold text-spark ring-1 ring-spark/25 hover:bg-spark hover:text-white transition-colors"
              >
                <Globe className="h-4 w-4" aria-hidden="true" />
                <span>View live profile</span>
                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
              <ShareButton
                title={`${fullName} — Buildemics Profile`}
                text={headline}
                url={`/students/${slug}`}
              />
            </>
          ) : (
            <span className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700">
              <Lock className="h-3.5 w-3.5 text-slate-500" aria-hidden="true" />
              <span>Private — Not in public directory</span>
            </span>
          )}
        </div>
      </div>

      {/* Live Announcements */}
      <div aria-live="polite" className="mt-4">
        {statusMessage && (
          <div className="flex items-start gap-2.5 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-900">
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700" aria-hidden="true" />
            <span>{statusMessage}</span>
          </div>
        )}
        {errorMessage && (
          <div
            role="alert"
            className="mt-2 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-900"
          >
            {errorMessage}
          </div>
        )}
      </div>

      <div className="mt-6 grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Left Column: Consent, Privacy, Uploads, Editor */}
        <div className="space-y-6 lg:col-span-8">
          {/* 1. Explicit Directory Consent */}
          <section className="rounded-3xl border-2 border-spark/25 bg-white p-6 shadow-xs">
            <div className="flex items-start justify-between gap-4">
              <div>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-lavender px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wide text-spark">
                  Step 1 · Required Consent
                </span>
                <label
                  htmlFor="consent-toggle"
                  className="mt-2 block text-base font-bold text-ink cursor-pointer"
                >
                  Show my profile in the Buildemics public directory.
                </label>
                <p id="consent-help" className="mt-1 text-sm text-slate-600">
                  Nothing is public without this opt-in. Turning it off immediately removes your
                  card from the directory, search results, API, sitemap, and{" "}
                  <code className="font-mono text-xs">llms.txt</code>.
                </p>
              </div>
              <input
                id="consent-toggle"
                type="checkbox"
                role="switch"
                checked={consentGiven}
                aria-describedby="consent-help"
                onChange={(e) => handleConsentToggle(e.target.checked)}
                className="bm-switch mt-1"
              />
            </div>

            {/* Per-field privacy controls */}
            <fieldset className="mt-5 border-t border-slate-100 pt-4">
              <legend className="text-xs font-bold uppercase tracking-wider text-slate-500">
                Per-Field Privacy Controls
              </legend>
              <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
                {[
                  {
                    id: "privacy-school",
                    label: "Hide school name",
                    checked: hideSchool,
                    onChange: setHideSchool,
                  },
                  {
                    id: "privacy-grade",
                    label: "Hide grade level",
                    checked: hideGrade,
                    onChange: setHideGrade,
                  },
                  {
                    id: "privacy-email",
                    label: "Hide email address",
                    checked: hideEmail,
                    onChange: setHideEmail,
                  },
                  {
                    id: "privacy-links",
                    label: "Hide external links",
                    checked: hideLinks,
                    onChange: setHideLinks,
                  },
                ].map((ctrl) => (
                  <div
                    key={ctrl.id}
                    className="flex items-center justify-between rounded-xl border border-slate-200 bg-chalk/70 px-3.5 py-2.5"
                  >
                    <label
                      htmlFor={ctrl.id}
                      className="inline-flex items-center gap-2 text-sm font-medium text-ink cursor-pointer"
                    >
                      {ctrl.checked ? (
                        <EyeOff className="h-4 w-4 text-slate-500" aria-hidden="true" />
                      ) : (
                        <Eye className="h-4 w-4 text-spark" aria-hidden="true" />
                      )}
                      <span>{ctrl.label}</span>
                    </label>
                    <input
                      id={ctrl.id}
                      type="checkbox"
                      role="switch"
                      checked={ctrl.checked}
                      onChange={(e) => ctrl.onChange(e.target.checked)}
                      className="bm-switch"
                    />
                  </div>
                ))}
              </div>
            </fieldset>
          </section>

          {/* 2. Upload Resume & Projects -> AI Card Builder */}
          <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-xs">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-lavender px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wide text-spark">
                  Step 2 · Upload &amp; AI Extraction
                </span>
                <h2 className="mt-2 text-lg font-bold text-ink">
                  Upload your resume (PDF) or add projects
                </h2>
                <p className="mt-1 text-sm text-slate-600">
                  AI reads messy resumes, project descriptions, links, or uploaded files and
                  turns them into an editable structured profile card.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setProjectsText(SAMPLE_MESSY_INPUT)}
                className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-spark/30 bg-lavender px-3 py-1.5 text-xs font-semibold text-spark hover:bg-spark hover:text-white transition-colors cursor-pointer"
              >
                <Wand2 className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Load sample messy resume</span>
              </button>
            </div>

            <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="rounded-2xl border border-dashed border-slate-300 bg-chalk/60 p-4">
                <label
                  htmlFor="resume-upload"
                  className="flex cursor-pointer flex-col gap-1 text-sm font-semibold text-ink"
                >
                  <span className="inline-flex items-center gap-2 text-spark">
                    <Upload className="h-4 w-4" aria-hidden="true" />
                    <span>Resume PDF (optional)</span>
                  </span>
                  <span className="text-xs font-normal text-slate-600">
                    PDF up to 6 MB. Text is extracted securely on the server.
                  </span>
                </label>
                <input
                  id="resume-upload"
                  type="file"
                  accept=".pdf,application/pdf"
                  onChange={(e) => setResumeFile(e.target.files?.[0] ?? null)}
                  className="mt-3 block w-full text-xs text-slate-600 file:mr-3 file:rounded-lg file:border-0 file:bg-spark file:px-3 file:py-1.5 file:text-xs file:font-semibold file:text-white hover:file:bg-deep"
                />
                {resumeFile && (
                  <p className="mt-2 text-xs font-medium text-deep">
                    Selected: {resumeFile.name}
                  </p>
                )}
              </div>

              <div className="rounded-2xl border border-dashed border-slate-300 bg-chalk/60 p-4">
                <label
                  htmlFor="project-files-upload"
                  className="flex cursor-pointer flex-col gap-1 text-sm font-semibold text-ink"
                >
                  <span className="inline-flex items-center gap-2 text-spark">
                    <Upload className="h-4 w-4" aria-hidden="true" />
                    <span>Project files (optional)</span>
                  </span>
                  <span className="text-xs font-normal text-slate-600">
                    Research abstracts, READMEs, or PDFs (.pdf, .txt, .md).
                  </span>
                </label>
                <input
                  id="project-files-upload"
                  type="file"
                  multiple
                  accept=".pdf,.txt,.md,application/pdf,text/plain,text/markdown"
                  onChange={(e) =>
                    setProjectFiles(Array.from(e.target.files ?? []))
                  }
                  className="mt-3 block w-full text-xs text-slate-600 file:mr-3 file:rounded-lg file:border-0 file:bg-deep file:px-3 file:py-1.5 file:text-xs file:font-semibold file:text-white hover:file:bg-spark"
                />
                {projectFiles.length > 0 && (
                  <p className="mt-2 text-xs font-medium text-deep">
                    {projectFiles.length} file(s) attached
                  </p>
                )}
              </div>
            </div>

            <div className="mt-4">
              <label
                htmlFor="projects-notes"
                className="block text-sm font-semibold text-ink"
              >
                Project links, abstracts, or notes
              </label>
              <p id="projects-notes-hint" className="mt-0.5 text-xs text-slate-500">
                Paste GitHub links, Buildemics research summaries, or rough bullet points.
              </p>
              <textarea
                id="projects-notes"
                rows={5}
                aria-describedby="projects-notes-hint"
                value={projectsText}
                onChange={(e) => setProjectsText(e.target.value)}
                placeholder="Example: Built an ESP32 coral reef temperature logger with Python ML anomaly detection (https://github.com/...)..."
                className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-ink"
              />
            </div>

            <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
              <button
                type="button"
                onClick={handleAiExtract}
                disabled={extracting}
                className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-gradient-to-r from-spark to-deep px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:opacity-95 disabled:opacity-60 cursor-pointer"
              >
                <Sparkles className="h-4 w-4" aria-hidden="true" />
                <span>{extracting ? "Building card with AI..." : "Build card with AI"}</span>
              </button>

              {aiModelUsed && (
                <span className="text-xs font-medium text-slate-500">
                  Last extracted using:{" "}
                  <code className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-ink">
                    {aiModelUsed}
                  </code>
                </span>
              )}
            </div>
          </section>

          {/* 3. Review & Edit Structured Profile */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              void persistProfile(true, consentGiven);
            }}
            className="space-y-6 rounded-3xl border border-slate-200 bg-white p-6 shadow-xs"
          >
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-lavender px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wide text-spark">
                Step 3 · Review, Edit &amp; Publish
              </span>
              <h2 className="mt-2 text-lg font-bold text-ink">
                Structured Profile Details
              </h2>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="profile-name" className="block text-sm font-semibold text-ink">
                  Full name <span aria-hidden="true">*</span>
                </label>
                <input
                  id="profile-name"
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm text-ink"
                />
              </div>

              <div>
                <label htmlFor="profile-grade" className="block text-sm font-semibold text-ink">
                  Grade
                </label>
                <input
                  id="profile-grade"
                  type="text"
                  value={grade}
                  onChange={(e) => setGrade(e.target.value)}
                  placeholder="Grade 11"
                  className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm text-ink"
                />
              </div>

              <div>
                <label htmlFor="profile-school" className="block text-sm font-semibold text-ink">
                  School name
                </label>
                <input
                  id="profile-school"
                  type="text"
                  value={school}
                  onChange={(e) => setSchool(e.target.value)}
                  placeholder="National Public School"
                  className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm text-ink"
                />
              </div>

              <div>
                <label htmlFor="profile-location" className="block text-sm font-semibold text-ink">
                  City / Country
                </label>
                <input
                  id="profile-location"
                  type="text"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  placeholder="Bengaluru, India"
                  className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm text-ink"
                />
              </div>
            </div>

            <div>
              <label htmlFor="profile-headline" className="block text-sm font-semibold text-ink">
                Headline
              </label>
              <input
                id="profile-headline"
                type="text"
                maxLength={180}
                value={headline}
                onChange={(e) => setHeadline(e.target.value)}
                placeholder="One-line summary of your research focus and what you build"
                className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm text-ink"
              />
            </div>

            <div>
              <label htmlFor="profile-bio" className="block text-sm font-semibold text-ink">
                About / Academic Bio
              </label>
              <textarea
                id="profile-bio"
                rows={3}
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm text-ink"
              />
            </div>

            {/* Subjects & Skills Tag Editors */}
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
              <div>
                <label htmlFor="add-subject-input" className="block text-sm font-semibold text-ink">
                  Research Subjects
                </label>
                <div className="mt-1.5 flex gap-2">
                  <input
                    id="add-subject-input"
                    type="text"
                    value={newSubject}
                    onChange={(e) => setNewSubject(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        addSubject();
                      }
                    }}
                    placeholder="e.g. Climate Science"
                    className="flex-1 rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-ink"
                  />
                  <button
                    type="button"
                    onClick={addSubject}
                    className="inline-flex min-h-11 items-center rounded-xl border border-slate-300 px-3 text-sm font-semibold text-ink hover:bg-slate-50 cursor-pointer"
                  >
                    Add
                  </button>
                </div>
                <ul className="mt-2.5 flex flex-wrap gap-1.5">
                  {subjects.map((sub) => (
                    <li
                      key={sub}
                      className="inline-flex items-center gap-1 rounded-lg bg-lavender px-2.5 py-1 text-xs font-semibold text-deep"
                    >
                      <span>{sub}</span>
                      <button
                        type="button"
                        aria-label={`Remove subject ${sub}`}
                        onClick={() =>
                          setSubjects((prev) => prev.filter((item) => item !== sub))
                        }
                        className="ml-0.5 rounded p-0.5 hover:bg-white/70 cursor-pointer"
                      >
                        ×
                      </button>
                    </li>
                  ))}
                </ul>
              </div>

              <div>
                <label htmlFor="add-skill-input" className="block text-sm font-semibold text-ink">
                  Skills &amp; Tools
                </label>
                <div className="mt-1.5 flex gap-2">
                  <input
                    id="add-skill-input"
                    type="text"
                    value={newSkill}
                    onChange={(e) => setNewSkill(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        addSkill();
                      }
                    }}
                    placeholder="e.g. Python, GIS"
                    className="flex-1 rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-ink"
                  />
                  <button
                    type="button"
                    onClick={addSkill}
                    className="inline-flex min-h-11 items-center rounded-xl border border-slate-300 px-3 text-sm font-semibold text-ink hover:bg-slate-50 cursor-pointer"
                  >
                    Add
                  </button>
                </div>
                <ul className="mt-2.5 flex flex-wrap gap-1.5">
                  {skills.map((sk) => (
                    <li
                      key={sk}
                      className="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-medium text-ink"
                    >
                      <span>{sk}</span>
                      <button
                        type="button"
                        aria-label={`Remove skill ${sk}`}
                        onClick={() =>
                          setSkills((prev) => prev.filter((item) => item !== sk))
                        }
                        className="ml-0.5 rounded p-0.5 hover:bg-slate-200 cursor-pointer"
                      >
                        ×
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Research Projects List Editor */}
            <div className="border-t border-slate-100 pt-5">
              <div className="flex items-center justify-between gap-3">
                <h3 className="text-base font-bold text-ink">Research &amp; Projects</h3>
                <button
                  type="button"
                  onClick={addEmptyProject}
                  className="inline-flex min-h-9 items-center gap-1.5 rounded-xl border border-spark/30 bg-lavender px-3 py-1.5 text-xs font-semibold text-spark hover:bg-spark hover:text-white transition-colors cursor-pointer"
                >
                  <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Add project</span>
                </button>
              </div>

              <div className="mt-3 space-y-4">
                {researchProjects.map((proj, index) => (
                  <div
                    key={index}
                    className="rounded-2xl border border-slate-200 bg-chalk/60 p-4 space-y-3"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold uppercase tracking-wide text-slate-500">
                        Project #{index + 1}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          setResearchProjects((prev) => prev.filter((_, i) => i !== index))
                        }
                        aria-label={`Delete project ${index + 1}`}
                        className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-medium text-red-700 hover:bg-red-50 cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Remove</span>
                      </button>
                    </div>

                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      <div>
                        <label
                          htmlFor={`proj-title-${index}`}
                          className="block text-xs font-semibold text-ink"
                        >
                          Title *
                        </label>
                        <input
                          id={`proj-title-${index}`}
                          type="text"
                          required
                          value={proj.title}
                          onChange={(e) => updateProject(index, { title: e.target.value })}
                          className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-ink"
                        />
                      </div>
                      <div>
                        <label
                          htmlFor={`proj-subject-${index}`}
                          className="block text-xs font-semibold text-ink"
                        >
                          Subject
                        </label>
                        <input
                          id={`proj-subject-${index}`}
                          type="text"
                          value={proj.subject}
                          onChange={(e) => updateProject(index, { subject: e.target.value })}
                          className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-ink"
                        />
                      </div>
                      <div>
                        <label
                          htmlFor={`proj-role-${index}`}
                          className="block text-xs font-semibold text-ink"
                        >
                          Role
                        </label>
                        <input
                          id={`proj-role-${index}`}
                          type="text"
                          value={proj.role}
                          onChange={(e) => updateProject(index, { role: e.target.value })}
                          className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-ink"
                        />
                      </div>
                      <div>
                        <label
                          htmlFor={`proj-url-${index}`}
                          className="block text-xs font-semibold text-ink"
                        >
                          Project URL
                        </label>
                        <input
                          id={`proj-url-${index}`}
                          type="url"
                          value={proj.url ?? ""}
                          onChange={(e) => updateProject(index, { url: e.target.value })}
                          placeholder="https://github.com/..."
                          className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-ink"
                        />
                      </div>
                    </div>

                    <div>
                      <label
                        htmlFor={`proj-summary-${index}`}
                        className="block text-xs font-semibold text-ink"
                      >
                        Summary *
                      </label>
                      <textarea
                        id={`proj-summary-${index}`}
                        rows={2}
                        required
                        value={proj.summary}
                        onChange={(e) => updateProject(index, { summary: e.target.value })}
                        className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-ink"
                      />
                    </div>

                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      <div>
                        <label
                          htmlFor={`proj-prog-${index}`}
                          className="block text-xs font-semibold text-ink"
                        >
                          Mentorship / Programme (optional)
                        </label>
                        <input
                          id={`proj-prog-${index}`}
                          type="text"
                          value={proj.mentorshipProgram ?? ""}
                          onChange={(e) =>
                            updateProject(index, { mentorshipProgram: e.target.value })
                          }
                          placeholder="Buildemics 10-Week Research Programme"
                          className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-ink"
                        />
                      </div>
                      <div>
                        <label
                          htmlFor={`proj-outcomes-${index}`}
                          className="block text-xs font-semibold text-ink"
                        >
                          Outcomes / Results (optional)
                        </label>
                        <input
                          id={`proj-outcomes-${index}`}
                          type="text"
                          value={proj.outcomes ?? ""}
                          onChange={(e) =>
                            updateProject(index, { outcomes: e.target.value })
                          }
                          placeholder="Metrics, paper, competition..."
                          className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-ink"
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* External Links Editor */}
            <div className="border-t border-slate-100 pt-5">
              <div className="flex items-center justify-between gap-3">
                <h3 className="text-base font-bold text-ink">External Links</h3>
                <button
                  type="button"
                  onClick={addEmptyLink}
                  className="inline-flex min-h-9 items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-ink hover:bg-slate-50 cursor-pointer"
                >
                  <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Add link</span>
                </button>
              </div>

              <div className="mt-3 space-y-2.5">
                {links.map((link, idx) => (
                  <div key={idx} className="flex flex-col gap-2 sm:flex-row sm:items-center">
                    <input
                      type="text"
                      aria-label={`Link ${idx + 1} label`}
                      value={link.label}
                      onChange={(e) =>
                        setLinks((prev) =>
                          prev.map((l, i) =>
                            i === idx ? { ...l, label: e.target.value } : l
                          )
                        )
                      }
                      placeholder="GitHub"
                      className="sm:w-40 rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-ink"
                    />
                    <input
                      type="url"
                      aria-label={`Link ${idx + 1} URL`}
                      value={link.url}
                      onChange={(e) =>
                        setLinks((prev) =>
                          prev.map((l, i) =>
                            i === idx ? { ...l, url: e.target.value } : l
                          )
                        )
                      }
                      placeholder="https://github.com/username"
                      className="flex-1 rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-ink"
                    />
                    <button
                      type="button"
                      aria-label={`Remove link ${idx + 1}`}
                      onClick={() =>
                        setLinks((prev) => prev.filter((_, i) => i !== idx))
                      }
                      className="inline-flex min-h-10 items-center justify-center rounded-xl border border-slate-200 px-3 text-xs font-medium text-red-700 hover:bg-red-50 cursor-pointer"
                    >
                      Remove
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* Save & Publish Actions */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-5">
              <button
                type="button"
                disabled={saving}
                onClick={() => void persistProfile(false, consentGiven)}
                className="inline-flex min-h-11 items-center rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-ink hover:bg-slate-50 disabled:opacity-60 cursor-pointer"
              >
                Save private draft
              </button>

              <div className="flex flex-col items-end gap-1">
                <button
                  type="submit"
                  disabled={saving || !consentGiven}
                  className="inline-flex min-h-11 items-center rounded-xl bg-spark px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-deep disabled:opacity-50 cursor-pointer"
                >
                  {saving ? "Saving..." : "Save & publish to directory"}
                </button>
                {!consentGiven && (
                  <p className="text-xs font-medium text-amber-800">
                    Turn ON Step 1 consent above to publish publicly.
                  </p>
                )}
              </div>
            </div>
          </form>
        </div>

        {/* Right Column: Live Interactive Card Preview */}
        <aside className="lg:col-span-4">
          <div className="sticky top-24 space-y-3">
            <h2 className="text-sm font-bold uppercase tracking-wider text-slate-600">
              Live Directory Card Preview
            </h2>
            <p className="text-xs text-slate-500">
              Reflects your current edits and per-field privacy switches in real time.
            </p>
            <StudentCard student={previewStudent} previewMode />
          </div>
        </aside>
      </div>
    </div>
  );
}
