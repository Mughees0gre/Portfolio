export const profile = {
  name: "Mughees Aamir",
  tagline: "[PLACEHOLDER: one-line tagline, e.g. Software Engineering student & builder]",
  about: [
    "[PLACEHOLDER: short bio paragraph 1 — who you are, what you study at COMSATS University (Lahore).]",
    "[PLACEHOLDER: short bio paragraph 2 — software development, web development, AI tools, creative technology.]",
    "[PLACEHOLDER: short bio paragraph 3 — what you're looking for / what you build now.]",
  ],
  university: "COMSATS University (Lahore)",
  degree: "Software Engineering",
  focus: "[PLACEHOLDER: current focus, e.g. AI tools / web development]",
};

export const nav = [
  { id: "about", index: "00", label: "About" },
  { id: "journey", index: "01", label: "Journey" },
  { id: "projects", index: "02", label: "Projects" },
  { id: "certifications", index: "03", label: "Certifications" },
  { id: "contact", index: "04", label: "Contact" },
];

export type Project = {
  file: string;
  name: string;
  blurb: string;
  tags: string[];
  href: string;
  image: string;
};

export const projects: Project[] = [
  {
    file: "[PLACEHOLDER: project 1 file label, e.g. myproject.app]",
    name: "[PLACEHOLDER: project 1 name]",
    blurb: "[PLACEHOLDER: project 1 description]",
    tags: ["[PLACEHOLDER: tag 1]", "[PLACEHOLDER: tag 2]"],
    href: "[PLACEHOLDER: project 1 repo or live URL]",
    image: "",
  },
  {
    file: "[PLACEHOLDER: project 2 file label]",
    name: "[PLACEHOLDER: project 2 name]",
    blurb: "[PLACEHOLDER: project 2 description]",
    tags: ["[PLACEHOLDER: tag 1]", "[PLACEHOLDER: tag 2]"],
    href: "[PLACEHOLDER: project 2 repo or live URL]",
    image: "",
  },
  {
    file: "[PLACEHOLDER: project 3 file label]",
    name: "[PLACEHOLDER: project 3 name]",
    blurb: "[PLACEHOLDER: project 3 description]",
    tags: ["[PLACEHOLDER: tag 1]", "[PLACEHOLDER: tag 2]"],
    href: "[PLACEHOLDER: project 3 repo or live URL]",
    image: "",
  },
];

export type Role = {
  company: string;
  role: string;
  bullets: string[];
  period: string;
};

export const experience: Role[] = [
  {
    company: "[PLACEHOLDER: current role company / lab / university org]",
    role: "[PLACEHOLDER: current role title]",
    period: "[PLACEHOLDER: period, e.g. Current role]",
    bullets: [
      "[PLACEHOLDER: bullet 1]",
      "[PLACEHOLDER: bullet 2]",
      "[PLACEHOLDER: bullet 3]",
    ],
  },
  {
    company: "[PLACEHOLDER: previous role company]",
    role: "[PLACEHOLDER: previous role title]",
    period: "[PLACEHOLDER: period]",
    bullets: [
      "[PLACEHOLDER: bullet 1]",
      "[PLACEHOLDER: bullet 2]",
    ],
  },
  {
    company: "[PLACEHOLDER: internship / earlier role company]",
    role: "[PLACEHOLDER: internship role title]",
    period: "[PLACEHOLDER: period]",
    bullets: [
      "[PLACEHOLDER: bullet 1]",
      "[PLACEHOLDER: bullet 2]",
      "[PLACEHOLDER: bullet 3]",
    ],
  },
];

export const education = {
  school: "COMSATS University (Lahore)",
  degree: "Software Engineering",
  /** Only known facts — no CGPA, no portal details. */
  detail: "Second semester",
};

export type Cert = { name: string; issuer: string; href: string };

/** Portrait path; relative to public/. Set by the builder or cms. */
export const portrait: string = "@/assets/portrait.jpg";

export const certifications: Cert[] = [];
/** No certifications yet — student at COMSATS University, second semester. */
export const links = {
  linkedin: "[PLACEHOLDER: LinkedIn profile URL]",
  email: "[PLACEHOLDER: mailto:you@example.com]",
  emailPlain: "[PLACEHOLDER: you@example.com]",
  github: "[PLACEHOLDER: GitHub profile URL, e.g. https://github.com/yourhandle]",
};

/** Deterministic contribution-grid placeholder — replace with your own data later. */
export function contributionGrid(): number[] {
  let seed = 20260101;
  const rnd = () => {
    seed = (seed * 1664525 + 1013904223) % 4294967296;
    return seed / 4294967296;
  };
  const cells: number[] = [];
  for (let w = 0; w < 53; w++) {
    for (let d = 0; d < 7; d++) {
      const weekend = d === 0 || d === 6 ? 0.52 : 1;
      const v = rnd() * weekend;
      cells.push(v > 0.84 ? 4 : v > 0.64 ? 3 : v > 0.44 ? 2 : v > 0.22 ? 1 : 0);
    }
  }
  return cells;
}

export const LEVELS = ["#16211a", "#0f4a26", "#127a3c", "#25c25c", "#9cffb8"];
