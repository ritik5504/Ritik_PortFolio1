export interface Project {
  id: string;
  index: string;
  title: string;
  subtitle: string;
  date: string;
  stack: string;
  bullets: string[];
  videoSrc: string;
  posterSrc: string;
  fallbackVideoSrc: string;
  githubUrl: string;
  liveUrl: string;
}

export interface HeroClip {
  title: string;
  src: string;
  fallbackSrc: string;
  projectId: string;
}

export interface SkillGroup {
  name: string;
  items: string[];
}

export type TechCategory =
  | "Languages"
  | "Frontend"
  | "Backend"
  | "Databases"
  | "AI/GenAI"
  | "Tools";

export interface TechItem {
  slug: string;
  name: string;
  category: TechCategory;
  color: string;
  glyph?: string;
  hasLogo: boolean;
  projects: string[]; // project ids
}

export interface Achievement {
  value: number;
  suffix: string;
  displayFormat?: "comma" | "plain";
  label: string;
  caption: string;
  href?: string;
}

export interface EducationItem {
  institution: string;
  location: string;
  degree: string;
  period: string;
  score: string;
}

export interface CertificationItem {
  title: string;
  issuer: string;
  date: string;
  url: string;
}

export const LINKS = {
  email: "mailto:rajritik34@gmail.com",
  emailDisplay: "rajritik34@gmail.com",
  phone: "+91 9905870990",
  phoneHref: "tel:+919905870990",
  linkedin: "https://www.linkedin.com/in/ritik5504/",
  github: "https://github.com/ritik5504",
  leetcode: "https://leetcode.com/u/ritik5504/",
  resumePdf: "https://drive.google.com/file/d/1G5XsphwfeBXO2qCmesEL7EqgacQNlu1Z/view?usp=sharing",
};

export const PROFILE = {
  name: "RITIK RAJ",
  fullName: "Ritik Raj",
  role: "Full Stack Developer | MERN & Generative AI",
  location: "Phagwara, Punjab, India",
  status: "Looking for a Software Development Engineer or Full Stack Developer role.",
  hero: {
    headlineTop: "IDEAS INTO",
    headlineBottom: "PRODUCTS",
    caption: "Full stack apps, real-time systems and generative AI.",
    hint: "SEE THE WORK →",
    bottomLeft:
      "Final-year B.Tech student building MERN applications, real-time products and LLM-powered tools.",
    bottomCenter: ["REACT", "NODE", "MONGODB", "GENAI"],
    bottomRight: "SCROLL",
  },
  intro: {
    statement:
      "I build full stack products with real-time features and AI at the core.",
    lead: "Final-year Computer Science student at Lovely Professional University, Phagwara. I work with React.js, Node.js, Express.js and MongoDB, secure APIs with JWT and RBAC, and LLM tools with LangChain and the Gemini API.",
  },
};

const R2_FALLBACK = "https://pub-86dc5b5484314368ac5436a674b0d919.r2.dev/";

/**
 * 8 clips for the Hero 3D Video Ribbon.
 * First 4 land in the 2x2 grid in exact order:
 * Row 1: SwiftTransit, LedgerX
 * Row 2: DevConnection, EquityIntel
 * Clips 5-8 travel the ribbon only and exit at the end of the rail.
 */
export const HERO_CLIPS: HeroClip[] = [
  {
    title: "SwiftTransit",
    src: "/videos/swifttransit.mov",
    fallbackSrc: "/videos/swifttransit.mov",
    projectId: "swifttransit",
  },
  {
    title: "LedgerX",
    src: "/videos/ledgerx.mov",
    fallbackSrc: "/videos/ledgerx.mov",
    projectId: "ledgerx",
  },
  {
    title: "DevConnection",
    src: "/videos/devconnection.mov",
    fallbackSrc: "/videos/devconnection.mov",
    projectId: "devconnection",
  },
  {
    title: "EquityIntel",
    src: "/videos/equityintel.mp4",
    fallbackSrc: "/videos/equityintel.mp4",
    projectId: "equityintel",
  },
  {
    title: "SwiftTransit",
    src: "/videos/swifttransit.mov",
    fallbackSrc: "/videos/swifttransit.mov",
    projectId: "swifttransit",
  },
  {
    title: "LedgerX",
    src: "/videos/ledgerx.mov",
    fallbackSrc: "/videos/ledgerx.mov",
    projectId: "ledgerx",
  },
  {
    title: "DevConnection",
    src: "/videos/devconnection.mov",
    fallbackSrc: "/videos/devconnection.mov",
    projectId: "devconnection",
  },
  {
    title: "EquityIntel",
    src: "/videos/equityintel.mp4",
    fallbackSrc: "/videos/equityintel.mp4",
    projectId: "equityintel",
  },
];

export const PROJECTS: Project[] = [
  {
    id: "equityintel",
    index: "1 of 4",
    title: "EquityIntel",
    subtitle: "AI-powered investment research agent",
    date: "July 2026",
    stack:
      "React.js, Node.js, Express.js, MongoDB, LangChain, Gemini 2.5 Flash, Zod, Yahoo Finance API",
    bullets: [
      "Built an AI research platform using LangChain and Gemini 2.5 Flash that generates structured INVEST/PASS recommendations, confidence scores, SWOT analyses and price targets.",
      "Integrated the Yahoo Finance API with Zod-validated structured outputs to analyze 10 days of historical stock data and standardize international valuations in INR.",
      "Reduced wait time on failed AI API requests from about 2 minutes to 2 seconds with fast-fail retry logic; added interactive SVG charts and MongoDB history for 20+ reports.",
    ],
    videoSrc: "/videos/equityintel.mp4",
    posterSrc: "/previews/equityintel.png",
    fallbackVideoSrc: `${R2_FALLBACK}designs/roadster-3d-car-landing.mp4`,
    githubUrl: "https://github.com/ritik5504/ai",
    liveUrl: "https://ai-nu-eight-26.vercel.app/",
  },
  {
    id: "devconnection",
    index: "2 of 4",
    title: "DevConnection",
    subtitle: "Developer networking platform",
    date: "May 2026",
    stack:
      "MERN, React.js, Node.js, Express.js, MongoDB, WebRTC, Socket.IO, JWT",
    bullets: [
      "Developed a MERN stack networking platform with JWT authentication supporting 500+ users.",
      "Implemented peer-to-peer video calling (WebRTC), real-time chat (Socket.IO), connection requests and profile-based developer discovery.",
      "Achieved a 95% successful connection rate in testing through database optimization, efficient API handling and reusable React components.",
    ],
    videoSrc: "/videos/devconnection.mov",
    posterSrc: "/previews/devconnection.png",
    fallbackVideoSrc: `${R2_FALLBACK}aaaf/living-portrait-hero.mp4`,
    githubUrl: "https://github.com/ritik5504/DevConnect",
    liveUrl: "https://dev-connect-liard.vercel.app/",
  },
  {
    id: "ledgerx",
    index: "3 of 4",
    title: "LedgerX",
    subtitle: "Ledger-based transaction system",
    date: "Mar 2026",
    stack: "React.js, Node.js, Express.js, MongoDB, JWT, RBAC",
    bullets: [
      "Engineered a ledger-based transaction system managing 10,000+ records with audit trails and account histories.",
      "Secured workflows with JWT authentication, RBAC and idempotency-key validation to prevent duplicate transactions and ensure data consistency.",
      "Built advanced search, filtering, categorization and analytics dashboards to simplify reconciliation and financial reporting.",
    ],
    videoSrc: "/videos/ledgerx.mov",
    posterSrc: "/previews/ledgerx.png",
    fallbackVideoSrc: `${R2_FALLBACK}aaaf/oraciteslArea.mp4`,
    githubUrl: "https://github.com/ritik5504/bank_system",
    liveUrl: "https://bank-system-murex.vercel.app/",
  },
  {
    id: "swifttransit",
    index: "4 of 4",
    title: "SwiftTransit",
    subtitle: "Bus Booking and Fleet Management Platform",
    date: "SEP 2026",
    stack:
      "Next.js 15, React 19, TypeScript, Tailwind CSS, PostgreSQL, Prisma, Zod, JWT (jose), Vitest",
    bullets: [
      "Built a bus booking platform with a database-backed reservation engine: 5-minute atomic seat locking, ACID transactions and conditional updates that prevent double booking.",
      "Added a concurrency test suite (16 passing Vitest tests) proving that when simultaneous requests target the same seat, exactly one succeeds.",
      "Implemented tiered cancellation refunds (90%, 75%, 50% or 0% based on hours before departure) with server-side ownership checks and a full audit trail.",
      "Designed role-based access control for passengers, operators and admins, with an admin console for fleet, routes, trips, live manifests, CSV export and revenue and occupancy reports.",
      "Used idempotency keys so repeated submissions return the existing booking instead of creating a duplicate.",
    ],
    videoSrc: "/videos/swifttransit.mov",
    posterSrc: "/previews/swifttransit.jpg",
    fallbackVideoSrc: `${R2_FALLBACK}aaaf/medusa-jellyfish-hero.mp4`,
    githubUrl: "https://github.com/ritik5504/assign",
    liveUrl: "https://bus-booking-five-mu.vercel.app/",
  },
];

export const SKILL_GROUPS: SkillGroup[] = [
  {
    name: "Languages",
    items: ["C++", "JavaScript (ES6+)", "SQL", "HTML5", "CSS3"],
  },
  {
    name: "Frameworks/Libraries",
    items: ["Node.js", "Express.js", "React.js", "Tailwind CSS", "Socket.IO"],
  },
  {
    name: "AI/GenAI",
    items: [
      "GenAI",
      "LLMs",
      "AI Agents",
      "RAG",
      "LangChain",
      "Prompt Eng.",
      "Gemini API",
    ],
  },
  {
    name: "Backend/Databases",
    items: [
      "REST APIs",
      "JWT",
      "RBAC",
      "WebSockets",
      "WebRTC",
      "MongoDB",
      "MySQL",
      "PostgreSQL",
    ],
  },
  {
    name: "Tools/Platforms",
    items: ["Git", "GitHub", "Postman", "Cursor AI", "GitHub Copilot"],
  },
  {
    name: "Core Concepts",
    items: [
      "DSA",
      "OOP",
      "DBMS",
      "Operating Systems",
      "Computer Networks",
    ],
  },
];

export const ACHIEVEMENTS: Achievement[] = [
  {
    value: 600,
    suffix: "+",
    label: "DSA Problems",
    caption: "600+ DSA problems solved on LeetCode",
    href: LINKS.leetcode,
  },
  {
    value: 1713,
    suffix: "",
    displayFormat: "comma",
    label: "Contest Rating",
    caption: "1,713 contest rating on LeetCode",
    href: LINKS.leetcode,
  },
  {
    value: 5,
    suffix: "th",
    label: "Hackathon Rank",
    caption: "5th position, Build-a-Thon Hackathon",
  },
  {
    value: 10000,
    suffix: "+",
    displayFormat: "comma",
    label: "Ledger Records",
    caption: "10,000+ ledger records managed (LedgerX)",
  },
];

export const EDUCATION: EducationItem[] = [
  {
    institution: "Lovely Professional University",
    location: "Phagwara, Punjab",
    degree: "B.Tech in Computer Science and Engineering",
    period: "Aug 2023 – Present",
    score: "CGPA 6.9",
  },
  {
    institution: "Manas Bhumi Sr. Sec. School",
    location: "Nalanda, Bihar",
    degree: "Intermediate",
    period: "Apr 2020 – Mar 2022",
    score: "64%",
  },
  {
    institution: "Cambridge School",
    location: "Nalanda, Bihar",
    degree: "Matriculation",
    period: "Apr 2019 – Mar 2020",
    score: "73%",
  },
];

export const CERTIFICATIONS: CertificationItem[] = [
  {
    title: "Oracle Certified Foundations Associate",
    issuer: "Oracle",
    date: "Mar 2026",
    url: "https://drive.google.com/file/d/1BHzUZggujoi46XUT4IZJqgaAyWwuYrsK/view?usp=sharing",
  },
  {
    title: "Privacy and Security in Social Media",
    issuer: "NPTEL",
    date: "Nov 2025",
    url: "https://drive.google.com/file/d/1s8rqJw4j6dezkLcJAjGKb4UKLBWqwgu9/view?usp=sharing",
  },
];

export const TECH_CATEGORIES: TechCategory[] = [
  "Languages",
  "Frontend",
  "Backend",
  "Databases",
  "AI/GenAI",
  "Tools",
];

export const CORE_CONCEPTS: string[] = [
  "DSA",
  "OOP",
  "DBMS",
  "Operating Systems",
  "Computer Networks",
];

export const TECH_ITEMS: TechItem[] = [
  // Languages (4)
  { slug: "cplusplus", name: "C++", category: "Languages", color: "#00599C", hasLogo: true, projects: [] },
  { slug: "javascript", name: "JavaScript", category: "Languages", color: "#F7DF1E", hasLogo: true, projects: ["equityintel", "devconnection", "ledgerx"] },
  { slug: "typescript", name: "TypeScript", category: "Languages", color: "#3178C6", hasLogo: true, projects: ["swifttransit"] },
  { slug: "html5", name: "HTML5", category: "Languages", color: "#E34F26", hasLogo: true, projects: ["equityintel", "devconnection", "ledgerx"] },

  // Frontend (4)
  { slug: "css3", name: "CSS3", category: "Frontend", color: "#1572B6", hasLogo: true, projects: ["equityintel", "devconnection", "ledgerx"] },
  { slug: "react", name: "React.js", category: "Frontend", color: "#61DAFB", hasLogo: true, projects: ["equityintel", "devconnection", "ledgerx", "swifttransit"] },
  { slug: "nextjs", name: "Next.js", category: "Frontend", color: "#f4f1ea", hasLogo: true, projects: ["swifttransit"] },
  { slug: "tailwindcss", name: "Tailwind CSS", category: "Frontend", color: "#06B6D4", hasLogo: true, projects: ["equityintel", "devconnection", "ledgerx", "swifttransit"] },

  // Backend (6)
  { slug: "nodejs", name: "Node.js", category: "Backend", color: "#339933", hasLogo: true, projects: ["equityintel", "devconnection", "ledgerx"] },
  { slug: "express", name: "Express.js", category: "Backend", color: "#f4f1ea", hasLogo: true, projects: ["equityintel", "devconnection", "ledgerx"] },
  { slug: "socketdotio", name: "Socket.IO", category: "Backend", color: "#f4f1ea", hasLogo: true, projects: ["devconnection"] },
  { slug: "webrtc", name: "WebRTC", category: "Backend", color: "#3399FF", hasLogo: true, projects: ["devconnection"] },
  { slug: "jwt", name: "JWT", category: "Backend", color: "#D63AFF", hasLogo: true, projects: ["devconnection", "ledgerx", "swifttransit"] },
  { slug: "rest", name: "REST APIs", category: "Backend", color: "#f4f1ea", glyph: "API", hasLogo: false, projects: ["equityintel", "devconnection", "ledgerx"] },

  // Databases (4)
  { slug: "mongodb", name: "MongoDB", category: "Databases", color: "#47A248", hasLogo: true, projects: ["equityintel", "devconnection", "ledgerx"] },
  { slug: "mysql", name: "MySQL", category: "Databases", color: "#4479A1", hasLogo: true, projects: [] },
  { slug: "postgresql", name: "PostgreSQL", category: "Databases", color: "#4169E1", hasLogo: true, projects: ["swifttransit"] },
  { slug: "prisma", name: "Prisma", category: "Databases", color: "#f4f1ea", hasLogo: true, projects: ["swifttransit"] },

  // AI/GenAI (5)
  { slug: "langchain", name: "LangChain", category: "AI/GenAI", color: "#4ADE80", hasLogo: true, projects: ["equityintel"] },
  { slug: "googlegemini", name: "Gemini API", category: "AI/GenAI", color: "#8E75B2", hasLogo: true, projects: ["equityintel"] },
  { slug: "zod", name: "Zod", category: "AI/GenAI", color: "#3E67B1", hasLogo: true, projects: ["equityintel", "swifttransit"] },
  { slug: "llms", name: "LLMs", category: "AI/GenAI", color: "#f4f1ea", glyph: "LLM", hasLogo: false, projects: ["equityintel"] },
  { slug: "rag", name: "RAG", category: "AI/GenAI", color: "#f4f1ea", glyph: "RAG", hasLogo: false, projects: [] },

  // Tools (6)
  { slug: "git", name: "Git", category: "Tools", color: "#F05032", hasLogo: true, projects: ["equityintel", "devconnection", "ledgerx"] },
  { slug: "github", name: "GitHub", category: "Tools", color: "#f4f1ea", hasLogo: true, projects: ["equityintel", "devconnection", "ledgerx"] },
  { slug: "postman", name: "Postman", category: "Tools", color: "#FF6C37", hasLogo: true, projects: ["equityintel", "devconnection", "ledgerx"] },
  { slug: "cursor", name: "Cursor AI", category: "Tools", color: "#f4f1ea", hasLogo: true, projects: [] },
  { slug: "githubcopilot", name: "GitHub Copilot", category: "Tools", color: "#f4f1ea", hasLogo: true, projects: [] },
  { slug: "vitest", name: "Vitest", category: "Tools", color: "#6E9F18", hasLogo: true, projects: ["swifttransit"] },
];

export interface FreelanceProjectStatus {
  label: string;
  state: "live" | "planned";
}

export interface FreelanceProject {
  id: string;
  title: string;
  initials: string;
  category: string;
  badge: string;
  role: string;
  client: string;
  shortDescription: string;
  description: string;
  features: string[];
  techStack: string[];
  keyLearning: string;
  liveUrl: string;
  githubUrl: string;
  image: string;
  imageAlt: string;
  status: FreelanceProjectStatus[];
}

export const FREELANCE_PROJECTS: FreelanceProject[] = [
  {
    id: "sonu-raaj-tour-and-travels",
    title: "Sonu Raaj Tour & Travels",
    initials: "SR",
    category: "Freelance / Client Project",
    badge: "Client Project",
    role: "Full Stack Developer",
    client:
      "A local travel and transportation business serving customers around Rajgir and Nalanda, Bihar",
    shortDescription:
      "A responsive vehicle booking website for a local travel business, with a booking request system and instant WhatsApp alerts to the admin.",
    description:
      "Designed and developed a modern, responsive travel and transportation booking website for Sonu Raaj Tour & Travels, a local travel business serving customers around Rajgir and Nalanda, Bihar. The platform simplifies the vehicle booking process by letting customers explore travel services, submit booking requests, and connect with the business easily. I focused on making the booking journey simple and accessible on both desktop and mobile.",
    features: [
      "Built a responsive, user-friendly travel booking website with a premium, professional look",
      "Developed the backend booking system to handle customer reservations",
      "Implemented booking request management with structured booking data",
      "Integrated WhatsApp notifications using the Twilio WhatsApp API to alert the admin about new bookings",
      "Designed a token payment workflow to support booking confirmation",
      "Made the booking journey simple and accessible across desktop and mobile",
    ],
    techStack: [
      "Next.js",
      "React.js",
      "JavaScript",
      "Tailwind CSS",
      "Node.js",
      "API Routes",
      "REST APIs",
      "Twilio WhatsApp API",
      "Git",
      "GitHub",
      "Vercel",
    ],
    keyLearning:
      "Real-world client requirements, full-stack application development, third-party API integration, booking workflows, and business-oriented problem solving.",
    liveUrl: "https://travel-phi-two-33.vercel.app/",
    githubUrl: "https://github.com/ritik5504/travel",
    image: "/projects/sonu-raaj.jpg",
    imageAlt:
      "Sonu Raaj Tour & Travels website showing the chauffeur-driven vehicle booking interface for Rajgir and Nalanda, Bihar",
    status: [
      {
        label: "Booking request flow, admin WhatsApp alerts, responsive UI",
        state: "live",
      },
      {
        label: "Online payment gateway for token payments",
        state: "planned",
      },
      {
        label:
          "Custom domain, to be connected when the client is ready (currently on a Vercel subdomain)",
        state: "planned",
      },
    ],
  },
];

export const NAV_ITEMS = [
  { label: "Intro", href: "#intro" },
  { label: "Projects", href: "#projects" },
  { label: "Freelancing", href: "#freelancing" },
  { label: "Skills", href: "#skills" },
  { label: "Numbers", href: "#numbers" },
  { label: "Education", href: "#education" },
  { label: "Contact", href: "#contact" },
];
