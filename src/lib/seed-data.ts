import bcrypt from "bcryptjs";
import { prisma } from "./prisma";
import { buildSearchText } from "./privacy";
import type { ResearchProject, StudentLink } from "./types";

interface SeedStudent {
  email: string;
  slug: string;
  fullName: string;
  school: string;
  grade: string;
  location: string;
  headline: string;
  bio: string;
  skills: string[];
  subjects: string[];
  isBuildemicsResearcher: boolean;
  researcherCohort: string | null;
  hideSchool?: boolean;
  hideGrade?: boolean;
  hideEmail?: boolean;
  consentGiven: boolean;
  isPublished: boolean;
  researchProjects: ResearchProject[];
  links: StudentLink[];
}

export const SEED_STUDENTS: SeedStudent[] = [
  {
    email: "ananya.iyer@student.buildemics.org",
    slug: "ananya-iyer",
    fullName: "Ananya Iyer",
    school: "National Public School, Indiranagar",
    grade: "Grade 12",
    location: "Bengaluru, India",
    headline: "Modeling urban heat islands with satellite thermal imagery and graph neural networks",
    bio: "High school researcher exploring climate resilience and geospatial machine learning. Completed a 10-week Buildemics research mentorship studying micro-climate heat anomalies across South Indian cities.",
    skills: ["Python", "PyTorch", "Google Earth Engine", "GIS", "Remote Sensing", "Statistical Modeling"],
    subjects: ["Climate Science", "Data Science & AI", "Urban Sustainability"],
    isBuildemicsResearcher: true,
    researcherCohort: "Summer 2026 Cohort",
    hideEmail: true,
    consentGiven: true,
    isPublished: true,
    researchProjects: [
      {
        title: "Spatiotemporal GNN for Bengaluru Urban Heat Island Forecasting",
        summary:
          "Combined Landsat-9 land surface temperature bands with tree-canopy density and road-network graphs to predict neighborhood-level heatwave hotspots 72 hours ahead.",
        subject: "Climate Science",
        role: "Lead Student Researcher (Mentored by PhD Scholar, IISc)",
        mentorshipProgram: "Buildemics 10-Week Research Programme",
        outcomes: "Achieved 1.4°C RMSE across 198 wards; accepted to Youth Climate Informatics Workshop.",
        url: "https://github.com/buildemics-showcase/bengaluru-uhi-gnn",
      },
      {
        title: "Open Canopy Audit Dashboard",
        summary:
          "Interactive web map helping municipal school clubs measure shade cover around bus stops and walking routes.",
        subject: "Urban Sustainability",
        role: "Creator",
        url: "https://github.com/buildemics-showcase/open-canopy-audit",
      },
    ],
    links: [
      { label: "GitHub", url: "https://github.com/buildemics-showcase" },
      { label: "Preprint Notes", url: "https://arxiv.org" },
    ],
  },
  {
    email: "rohan.mehta@student.buildemics.org",
    slug: "rohan-mehta",
    fullName: "Rohan Mehta",
    school: "Dhirubhai Ambani International School",
    grade: "Grade 11",
    location: "Mumbai, India",
    headline: "Edge AI diagnostics for low-cost diabetic retinopathy screening in rural clinics",
    bio: "Focused on making medical computer vision reliable on low-power hardware. Built quantized vision models during my Buildemics mentorship with a biomedical imaging PhD candidate.",
    skills: ["Python", "PyTorch", "ONNX Runtime", "Computer Vision", "Raspberry Pi", "React"],
    subjects: ["Data Science & AI", "Healthcare & Biomedical"],
    isBuildemicsResearcher: true,
    researcherCohort: "Fall 2026 Cohort",
    hideEmail: true,
    consentGiven: true,
    isPublished: true,
    researchProjects: [
      {
        title: "RetinaLite: 8-bit Quantized ViT for Fundus Screening",
        summary:
          "Compressed a Vision Transformer to 14 MB using knowledge distillation and INT8 quantization so retinal grading runs offline in under 400ms on a Raspberry Pi 5.",
        subject: "Healthcare & Biomedical",
        role: "Student Researcher",
        mentorshipProgram: "Buildemics 10-Week Research Programme",
        outcomes: "0.94 AUROC on APTOS validation split with 68% lower memory footprint.",
        url: "https://github.com/buildemics-showcase/retinalite",
      },
    ],
    links: [{ label: "GitHub", url: "https://github.com/buildemics-showcase/retinalite" }],
  },
  {
    email: "meera.krishnan@student.buildemics.org",
    slug: "meera-krishnan",
    fullName: "Meera Krishnan",
    school: "Delhi Public School, R.K. Puram",
    grade: "Grade 12",
    location: "New Delhi, India",
    headline: "Quantifying soil carbon sequestration and climate resilience in agroforestry plots",
    bio: "Environmental science researcher investigating nature-based climate mitigation. Analyzed field soil spectroscopy and multi-year rainfall data with a PhD mentor in ecology.",
    skills: ["R", "Python", "Climate Modeling", "Soil Spectroscopy", "Data Visualization", "LaTeX"],
    subjects: ["Climate Science", "Life Sciences", "Environmental Engineering"],
    isBuildemicsResearcher: true,
    researcherCohort: "Spring 2026 Cohort",
    hideEmail: true,
    consentGiven: true,
    isPublished: true,
    researchProjects: [
      {
        title: "Soil Organic Carbon Retention Across Semi-Arid Agroforestry Systems",
        summary:
          "Evaluated carbon storage gains under native nitrogen-fixing tree intercropping across 42 smallholder plots using NIR spectral regression and CMIP6 climate projections.",
        subject: "Climate Science",
        role: "Lead Researcher",
        mentorshipProgram: "Buildemics 10-Week Research Programme",
        outcomes: "Co-authored a 24-page literature & modeling synthesis; regional science fair gold medalist.",
        url: "https://github.com/buildemics-showcase/agroforestry-carbon",
      },
    ],
    links: [{ label: "Research Paper Draft", url: "https://github.com/buildemics-showcase/agroforestry-carbon" }],
  },
  {
    email: "kabir.malhotra@student.buildemics.org",
    slug: "kabir-malhotra",
    fullName: "Kabir Malhotra",
    school: "The Shri Ram School, Moulsari",
    grade: "Grade 11",
    location: "Gurugram, India",
    headline: "Agent-based economic simulations of digital micro-credit and household shock resilience",
    bio: "Passionate about development economics and computational social science. Built open-source agent simulations during my Buildemics mentorship to test repayment flexibility policies.",
    skills: ["Python", "Mesa ABM", "Econometrics", "Pandas", "TypeScript", "Next.js"],
    subjects: ["Economics & Management", "Computational Social Science"],
    isBuildemicsResearcher: true,
    researcherCohort: "Summer 2026 Cohort",
    hideEmail: true,
    consentGiven: true,
    isPublished: true,
    researchProjects: [
      {
        title: "Simulating Micro-Merchant Liquidity Shocks Under Flexible UPI Credit",
        summary:
          "Simulated 5,000 heterogeneous micro-merchants facing seasonal demand drops to compare grace-period designs against fixed weekly repayment schedules.",
        subject: "Economics & Management",
        role: "Student Researcher",
        mentorshipProgram: "Buildemics 10-Week Research Programme",
        outcomes: "Demonstrated 22% reduction in default cascades under income-linked grace windows.",
        url: "https://github.com/buildemics-showcase/upi-credit-abm",
      },
    ],
    links: [{ label: "GitHub", url: "https://github.com/buildemics-showcase/upi-credit-abm" }],
  },
  {
    email: "zara.nair@student.buildemics.org",
    slug: "zara-nair",
    fullName: "Zara Nair",
    school: "Greenwood High International School",
    grade: "Grade 10",
    location: "Bengaluru, India",
    headline: "Computational guide-RNA design for rapid CRISPR-Cas13 dengue serotype detection",
    bio: "Tenth-grade computational biology enthusiast building bioinformatics pipelines for tropical disease diagnostics and synthetic biology education.",
    skills: ["Python", "Bioinformatics", "Biopython", "RNA Folding", "Jupyter", "Statistics"],
    subjects: ["Life Sciences", "Biotechnology"],
    isBuildemicsResearcher: false,
    researcherCohort: null,
    hideEmail: true,
    consentGiven: true,
    isPublished: true,
    researchProjects: [
      {
        title: "DengueGuide: Off-Target Scoring for Cas13a crRNAs",
        summary:
          "Built a scoring pipeline across 1,200 DENV-1 through DENV-4 genomes to rank conserved crRNA spacers with minimal human transcriptome cross-reactivity.",
        subject: "Biotechnology",
        role: "Independent Researcher",
        outcomes: "Open-source benchmark notebook used by 3 school bio clubs.",
        url: "https://github.com/buildemics-showcase/dengue-guide-rna",
      },
    ],
    links: [{ label: "GitHub", url: "https://github.com/buildemics-showcase/dengue-guide-rna" }],
  },
  {
    email: "arjun.subramanian@student.buildemics.org",
    slug: "arjun-subramanian",
    fullName: "Arjun Subramanian",
    school: "PSBB Senior Secondary School",
    grade: "Grade 12",
    location: "Chennai, India",
    headline: "Autonomous acoustic buoys monitoring coral reef health and ocean warming stress",
    bio: "Hardware tinkerer and marine conservation builder combining underwater hydrophones, ESP32 microcontrollers, and spectrogram CNNs to track reef biodiversity.",
    skills: ["C++", "ESP32", "Signal Processing", "TensorFlow Lite", "CAD", "Marine Ecology"],
    subjects: ["Robotics & Hardware", "Climate Science", "Environmental Engineering"],
    isBuildemicsResearcher: false,
    researcherCohort: null,
    hideEmail: true,
    consentGiven: true,
    isPublished: true,
    researchProjects: [
      {
        title: "ReefEar: Solar-Powered Hydrophone Buoy for Bleaching Early Warning",
        summary:
          "Designed a waterproof 3D-printed buoy that records reef snapping-shrimp acoustic indices to detect thermal bleaching stress early.",
        subject: "Climate Science",
        role: "Hardware & ML Lead",
        outcomes: "Tested in coastal tank trials; shortlisted at National Robotics Olympiad.",
        url: "https://github.com/buildemics-showcase/reefear-buoy",
      },
    ],
    links: [{ label: "Build Log", url: "https://github.com/buildemics-showcase/reefear-buoy" }],
  },
  {
    email: "sanaaya.patel@student.buildemics.org",
    slug: "sanaaya-patel",
    fullName: "Sanaaya Patel",
    school: "Ahmedabad International School",
    grade: "Grade 11",
    location: "Ahmedabad, India",
    headline: "Solar microgrid load forecasting and battery lifespan optimization for rural schools",
    bio: "Studying clean energy systems and operations research. My work pairs irradiance time-series forecasting with lithium-iron-phosphate battery dispatch rules.",
    skills: ["Python", "Time Series", "XGBoost", "Linear Programming", "Energy Modeling"],
    subjects: ["Climate Science", "Civil & Environmental Engineering", "Data Science & AI"],
    isBuildemicsResearcher: false,
    researcherCohort: null,
    hideEmail: true,
    consentGiven: true,
    isPublished: true,
    researchProjects: [
      {
        title: "SunDispatch: Cloud-Cover Aware Microgrid Scheduling",
        summary:
          "Formulated a mixed-integer linear program using short-term sky-cover forecasts to cut peak diesel backup runtime by 34% in simulated school microgrids.",
        subject: "Civil & Environmental Engineering",
        role: "Author",
        url: "https://github.com/buildemics-showcase/sundispatch",
      },
    ],
    links: [{ label: "GitHub", url: "https://github.com/buildemics-showcase/sundispatch" }],
  },
  {
    email: "devansh.kulkarni@student.buildemics.org",
    slug: "devansh-kulkarni",
    fullName: "Devansh Kulkarni",
    school: "Vidyashilp Academy",
    grade: "Grade 10",
    location: "Bengaluru, India",
    headline: "Multilingual speech-to-phoneme reading coach for students with dyslexia",
    bio: "Building inclusive EdTech and Indic speech tools. Interested in how lightweight ASR models can give low-stress phonics feedback in Kannada and Hindi.",
    skills: ["TypeScript", "Next.js", "Whisper", "Web Audio API", "Python", "Accessibility"],
    subjects: ["Data Science & AI", "Education Technology"],
    isBuildemicsResearcher: false,
    researcherCohort: null,
    hideSchool: true,
    hideEmail: true,
    consentGiven: true,
    isPublished: true,
    researchProjects: [
      {
        title: "AksharaVoice: Phoneme-Level Reading Practice App",
        summary:
          "Browser-based reading companion that aligns spoken syllables against Kannada and Hindi flashcards without storing child audio on remote servers.",
        subject: "Education Technology",
        role: "Full-Stack Developer",
        outcomes: "Piloted with 18 primary school learners.",
        url: "https://github.com/buildemics-showcase/aksharavoice",
      },
    ],
    links: [{ label: "GitHub", url: "https://github.com/buildemics-showcase/aksharavoice" }],
  },
  {
    email: "tara.sen@student.buildemics.org",
    slug: "tara-sen",
    fullName: "Tara Sen",
    school: "Modern High School for Girls",
    grade: "Grade 12",
    location: "Kolkata, India",
    headline: "Mapping transit equity and heat-stress walkability across East Kolkata corridors",
    bio: "Civic data researcher studying how public transit access intersects with extreme summer temperatures and informal commuter routes.",
    skills: ["QGIS", "Python", "GeoPandas", "OpenStreetMap", "Urban Policy", "Survey Design"],
    subjects: ["Urban Sustainability", "Economics & Management", "Climate Science"],
    isBuildemicsResearcher: false,
    researcherCohort: null,
    hideEmail: true,
    consentGiven: true,
    isPublished: true,
    researchProjects: [
      {
        title: "CoolCommute Kolkata: Heat-Weighted Isochrone Maps",
        summary:
          "Generated shade-adjusted walking isochrones around 28 metro and bus hubs using OpenStreetMap building heights and wet-bulb temperature logs.",
        subject: "Urban Sustainability",
        role: "Lead Analyst",
        url: "https://github.com/buildemics-showcase/coolcommute-kolkata",
      },
    ],
    links: [{ label: "Map Portfolio", url: "https://github.com/buildemics-showcase/coolcommute-kolkata" }],
  },
  {
    email: "ishaan.verma@student.buildemics.org",
    slug: "ishaan-verma",
    fullName: "Ishaan Verma",
    school: "Sanskriti School",
    grade: "Grade 11",
    location: "New Delhi, India",
    headline: "Detecting short-period exoplanet transits in TESS light curves with Bayesian MCMC",
    bio: "Astrophysics student working on open astronomical datasets, detrending stellar variability, and fitting planetary radii with Markov Chain Monte Carlo.",
    skills: ["Python", "Astropy", "Lightkurve", "Bayesian Inference", "NumPy", "SciPy"],
    subjects: ["Astrophysics & Physics", "Data Science & AI"],
    isBuildemicsResearcher: false,
    researcherCohort: null,
    hideEmail: true,
    consentGiven: true,
    isPublished: true,
    researchProjects: [
      {
        title: "TESS TransitVet: Automated False-Positive Vetting Pipeline",
        summary:
          "Implemented odd-even transit depth comparisons and centroid shift checks on 400 TESS Objects of Interest to flag eclipsing binary mimics.",
        subject: "Astrophysics & Physics",
        role: "Student Researcher",
        url: "https://github.com/buildemics-showcase/tess-transitvet",
      },
    ],
    links: [{ label: "GitHub", url: "https://github.com/buildemics-showcase/tess-transitvet" }],
  },
];

let seededInProcess = false;

export async function seedDatabase(force = false): Promise<{ created: number; skipped: number }> {
  if (!force && seededInProcess) {
    return { created: 0, skipped: 0 };
  }

  const existingCount = await prisma.studentProfile.count();
  if (!force && existingCount > 0) {
    seededInProcess = true;
    return { created: 0, skipped: existingCount };
  }

  const studentPasswordHash = await bcrypt.hash("StudentDemo123!", 10);
  const adminPasswordHash = await bcrypt.hash("AdminDemo123!", 10);

  // Admin evaluator account
  await prisma.user.upsert({
    where: { email: "admin@buildemics.org" },
    update: { role: "ADMIN" },
    create: {
      email: "admin@buildemics.org",
      name: "Buildemics Admin",
      passwordHash: adminPasswordHash,
      role: "ADMIN",
    },
  });

  // Demo student account for end-to-end testing (starts unpublished with consent OFF)
  const demoUser = await prisma.user.upsert({
    where: { email: "demo@buildemics.org" },
    update: {},
    create: {
      email: "demo@buildemics.org",
      name: "Aarav Sharma",
      passwordHash: studentPasswordHash,
      role: "STUDENT",
    },
  });

  await prisma.studentProfile.upsert({
    where: { userId: demoUser.id },
    update: {},
    create: {
      userId: demoUser.id,
      slug: "aarav-sharma-demo",
      fullName: "Aarav Sharma",
      school: "National Public School, Koramangala",
      grade: "Grade 11",
      location: "Bengaluru, India",
      headline: "High school builder exploring computational biology and climate telemetry",
      bio: "Interested in applying machine learning to environmental monitoring and bioinformatics. Upload a resume or add projects below to regenerate this card with AI.",
      skills: ["Python", "Data Analysis", "FastAPI"],
      subjects: ["Data Science & AI", "Climate Science"],
      researchProjects: [],
      links: [],
      consentGiven: false,
      isPublished: false,
      isBuildemicsResearcher: false,
      hideEmail: true,
      searchText: "",
    },
  });

  let created = 0;
  let skipped = 0;

  for (const s of SEED_STUDENTS) {
    const existing = await prisma.studentProfile.findUnique({ where: { slug: s.slug } });
    if (existing && !force) {
      skipped += 1;
      continue;
    }

    const user = await prisma.user.upsert({
      where: { email: s.email },
      update: { name: s.fullName },
      create: {
        email: s.email,
        name: s.fullName,
        passwordHash: studentPasswordHash,
        role: "STUDENT",
      },
    });

    const searchText = buildSearchText({
      fullName: s.fullName,
      school: s.school,
      grade: s.grade,
      location: s.location,
      headline: s.headline,
      bio: s.bio,
      skills: s.skills,
      subjects: s.subjects,
      researchProjects: s.researchProjects,
      isBuildemicsResearcher: s.isBuildemicsResearcher,
      hideSchool: s.hideSchool,
      hideGrade: s.hideGrade,
    });

    await prisma.studentProfile.upsert({
      where: { slug: s.slug },
      update: {
        fullName: s.fullName,
        school: s.school,
        grade: s.grade,
        location: s.location,
        headline: s.headline,
        bio: s.bio,
        skills: s.skills,
        subjects: s.subjects,
        researchProjects: s.researchProjects as unknown as object,
        links: s.links as unknown as object,
        isBuildemicsResearcher: s.isBuildemicsResearcher,
        researcherCohort: s.researcherCohort,
        hideSchool: Boolean(s.hideSchool),
        hideGrade: Boolean(s.hideGrade),
        hideEmail: s.hideEmail ?? true,
        consentGiven: s.consentGiven,
        consentUpdatedAt: s.consentGiven ? new Date() : null,
        isPublished: s.isPublished,
        searchText,
      },
      create: {
        userId: user.id,
        slug: s.slug,
        fullName: s.fullName,
        school: s.school,
        grade: s.grade,
        location: s.location,
        headline: s.headline,
        bio: s.bio,
        skills: s.skills,
        subjects: s.subjects,
        researchProjects: s.researchProjects as unknown as object,
        links: s.links as unknown as object,
        isBuildemicsResearcher: s.isBuildemicsResearcher,
        researcherCohort: s.researcherCohort,
        hideSchool: Boolean(s.hideSchool),
        hideGrade: Boolean(s.hideGrade),
        hideEmail: s.hideEmail ?? true,
        consentGiven: s.consentGiven,
        consentUpdatedAt: s.consentGiven ? new Date() : null,
        isPublished: s.isPublished,
        searchText,
        aiModelUsed: "seed-profile",
      },
    });
    created += 1;
  }

  seededInProcess = true;
  return { created, skipped };
}
