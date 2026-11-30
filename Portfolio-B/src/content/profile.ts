export const profile = {
  name: "Mughees Aamir",
  tagline: "[PLACEHOLDER: one-line tagline, e.g. Software Engineering student & builder]",
  about: [
    "[PLACEHOLDER: short bio paragraph 1 — who you are, what you study at COMSATS University (Lahore).]",
    "[PLACEHOLDER: short bio paragraph 2 — software development, web development, AI tools, creative technology.]",
    "[PLACEHOLDER: short bio paragraph 3 — what you're looking for / what you build now.]",
  ],
  university: "COMSATS University (Lahore)",
  degree: "[PLACEHOLDER: degree, e.g. B.E. Software Engineering]",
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
  name: string;
  file: string;
  blurb: string;
  tags: string[];
  href: string;
};

export const projects: Project[] = [
  {
    name: "[PLACEHOLDER: project 1 name]",
    file: "[PLACEHOLDER: project 1 file label, e.g. myproject.app]",
    blurb: "[PLACEHOLDER: project 1 description]",
    tags: ["[PLACEHOLDER: tag 1]", "[PLACEHOLDER: tag 2]"],
    href: "[PLACEHOLDER: project 1 repo or live URL]",
  },
  {
    name: "[PLACEHOLDER: project 2 name]",
    file: "[PLACEHOLDER: project 2 file label]",
    blurb: "[PLACEHOLDER: project 2 description]",
    tags: ["[PLACEHOLDER: tag 1]", "[PLACEHOLDER: tag 2]"],
    href: "[PLACEHOLDER: project 2 repo or live URL]",
  },
  {
    name: "[PLACEHOLDER: project 3 name]",
    file: "[PLACEHOLDER: project 3 file label]",
    blurb: "[PLACEHOLDER: project 3 description]",
    tags: ["[PLACEHOLDER: tag 1]", "[PLACEHOLDER: tag 2]"],
    href: "[PLACEHOLDER: project 3 repo or live URL]",
  },
];

export type Role = {
  company: string;
  role: string;
  period: string;
  bullets: string[];
};

export const experience: Role[] = [
  {
    company: "[PLACEHOLDER: current role company / lab / university org]",
    role: "[PLACEHOLDER: current role title]",
    period: "[PLACEHOLDER: period, e.g. Current role]",
    bullets: ["[PLACEHOLDER: bullet 1]", "[PLACEHOLDER: bullet 2]", "[PLACEHOLDER: bullet 3]"],
  },
  {
    company: "[PLACEHOLDER: previous role company]",
    role: "[PLACEHOLDER: previous role title]",
    period: "[PLACEHOLDER: period]",
    bullets: ["[PLACEHOLDER: bullet 1]", "[PLACEHOLDER: bullet 2]"],
  },
  {
    company: "[PLACEHOLDER: internship / earlier role company]",
    role: "[PLACEHOLDER: internship role title]",
    period: "[PLACEHOLDER: period]",
    bullets: ["[PLACEHOLDER: bullet 1]", "[PLACEHOLDER: bullet 2]", "[PLACEHOLDER: bullet 3]"],
  },
];

export const education = {
  school: "COMSATS University (Lahore)",
  degree: "[PLACEHOLDER: degree]",
  detail: "[PLACEHOLDER: program detail, e.g. Software Engineering • CGPA if you want to state one]",
};

export type Cert = { name: string; issuer: string; href: string };

export const certifications: Cert[] = [
  {
    name: "[PLACEHOLDER: certification 1 name]",
    issuer: "[PLACEHOLDER: certification 1 issuer]",
    href: "[PLACEHOLDER: certification 1 badge URL]",
  },
  {
    name: "[PLACEHOLDER: certification 2 name]",
    issuer: "[PLACEHOLDER: certification 2 issuer]",
    href: "[PLACEHOLDER: certification 2 badge URL]",
  },
  {
    name: "[PLACEHOLDER: certification 3 name]",
    issuer: "[PLACEHOLDER: certification 3 issuer]",
    href: "[PLACEHOLDER: certification 3 badge URL]",
  },
  {
    name: "[PLACEHOLDER: certification 4 name]",
    issuer: "[PLACEHOLDER: certification 4 issuer]",
    href: "[PLACEHOLDER: certification 4 badge URL]",
  },
  {
    name: "[PLACEHOLDER: certification 5 name]",
    issuer: "[PLACEHOLDER: certification 5 issuer]",
    href: "[PLACEHOLDER: certification 5 badge URL]",
  },
];

export const links = {
  linkedin: "[PLACEHOLDER: LinkedIn profile URL]",
  email: "[PLACEHOLDER: mailto:you@example.com]",
  emailPlain: "[PLACEHOLDER: you@example.com]",
  github: "[PLACEHOLDER: GitHub profile URL, e.g. https://github.com/yourhandle]",
  githubHandle: "[PLACEHOLDER: GitHub handle, e.g. yourhandle]",
  linkedinHandle: "[PLACEHOLDER: LinkedIn handle, e.g. mughees-aamir]",
};

export const spec: [string, string][] = [
  ["Name", profile.name],
  ["University", profile.university],
  ["Degree", education.degree],
  ["Stack", "[PLACEHOLDER: stack, e.g. React · TypeScript · Vite]"],
  ["Focus", profile.focus],
  ["Certifications", "[PLACEHOLDER: cert count]"],
  ["Status", "[PLACEHOLDER: status, e.g. Open to conversations]"],
];

export const closingLine = "[PLACEHOLDER: contact tagline, e.g. Ping me before my context window expires:]";