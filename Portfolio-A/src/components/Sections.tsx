import { useMemo } from "react";
import {
  ArrowIcon,
  BoxIcon,
  BriefcaseIcon,
  LinkedInIcon,
  MailIcon,
  Reveal,
  SafeLink,
  useTyped,
} from "@/components/Chrome";
import {
  LEVELS,
  certifications,
  contributionGrid,
  education,
  experience,
  links,
  projects,
  profile,
} from "@/content/profile";
import heroImg from "@/assets/crt-hero.svg";
import bandImg from "@/assets/keyboard-band.svg";
import deskImg from "@/assets/desk-portrait.svg";

/* ------------------------------------------------------------------ */

function SectionHead({
  index,
  title,
  sub,
}: {
  index: string;
  title: string;
  sub: string;
}) {
  return (
    <Reveal>
      <div className="flex items-center gap-4">
        <span className="tracked text-[10px] tnum text-amber">
          {index} / Section
        </span>
        <span className="h-px flex-1 bg-line" />
        <span className="tracked text-[9px] text-muted">EOF</span>
      </div>
      <h2
        data-text={title}
        className="glitch mt-5 font-display text-[clamp(2.75rem,7.5vw,5.25rem)] leading-[0.88] text-phos glow"
      >
        {title}
      </h2>
      <p className="mt-4 max-w-[60ch] text-[15px] leading-relaxed text-muted md:text-base">
        {sub}
      </p>
    </Reveal>
  );
}

/* ------------------------------------------------------------------ */

export function Hero() {
  const typed = useTyped("Hello", 120);

  return (
    <section id="about" className="relative isolate overflow-hidden">
      <div className="absolute inset-0 -z-10">
        <img
          src={heroImg}
          alt=""
          aria-hidden="true"
          className="h-full w-full object-cover object-[72%_50%] opacity-[0.55]"
        />
        <div className="absolute inset-0 bg-[linear-gradient(100deg,#0B0F0C_14%,rgba(11,15,12,0.9)_44%,rgba(11,15,12,0.42)_76%,rgba(11,15,12,0.7)_100%)]" />
        <div className="absolute inset-x-0 bottom-0 h-44 bg-[linear-gradient(to_top,#0B0F0C_12%,transparent)]" />
      </div>

      <div className="mx-auto max-w-6xl px-6 pb-20 pt-24 md:px-10 md:pb-28 md:pt-32">
        <Reveal y={12}>
          <div className="flex items-center gap-4">
            <span className="tracked text-[10px] tnum text-amber">
              00 / About
            </span>
            <span className="h-px w-16 bg-line" />
            <span className="tracked text-[9px] text-muted">
              Booting profile.exe
            </span>
          </div>
        </Reveal>

        <div className="mt-8 grid gap-x-12 gap-y-12 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <h1 className="font-display text-[clamp(4.25rem,15vw,10.5rem)] leading-[0.8] text-phos glow">
              <span className="glitch inline-block" data-text="Hi there">
                {typed}
              </span>
              <span className="blink ml-3 inline-block h-[0.62em] w-[0.34em] translate-y-[0.02em] bg-phos align-baseline" />
            </h1>

            <div className="mt-7 flex flex-wrap items-center gap-x-4 gap-y-2">
              <p className="tracked text-[11px] text-mist">{profile.name}</p>
              <span className="h-3 w-px bg-line" />
              <p className="tracked text-[11px] text-amber glow-amber">
                {profile.tagline}
              </p>
              <span className="h-3 w-px bg-line" />
              <p className="tracked text-[11px] text-muted">
                [PLACEHOLDER: one-word focus label, e.g. Software / AI / Web]
              </p>
            </div>

            <div className="mt-8 max-w-[56ch] space-y-5 text-[17px] leading-[1.75] text-mist/90 md:text-[19px]">
              {profile.about.map((p, i) => (
                <p key={i}>{p}</p>
              ))}
            </div>

            <div className="mt-10 flex flex-wrap items-center gap-3">
              <a
                href="#projects"
                className="bevel group inline-flex items-center gap-2 bg-phos px-5 py-3 text-[13px] font-medium text-screen transition-all hover:-translate-y-[1px] hover:bg-phoslight"
              >
                View projects
                <ArrowIcon className="transition-transform group-hover:translate-x-[2px] group-hover:-translate-y-[2px]" />
              </a>
              <a
                href="#journey"
                className="bevel inline-flex items-center gap-2 bg-panel px-5 py-3 text-[13px] text-mist transition-all hover:-translate-y-[1px] hover:border-phos hover:text-phos"
              >
                Read the journey
              </a>
            </div>
          </div>

          {/* system spec panel */}
          <div className="lg:col-span-5 lg:pt-16">
            <Reveal delay={0.12}>
              <div className="bevel bg-panel/80 backdrop-blur-[2px]">
                <div className="flex items-center justify-between border-b border-line px-5 py-3">
                  <span className="tracked text-[9px] text-muted">
                    System spec
                  </span>
                  <span className="flex items-center gap-1.5">
                    <span className="blink inline-block h-1.5 w-1.5 bg-phos" />
                    <span className="tracked text-[9px] text-phosdark">Live</span>
                  </span>
                </div>
                <dl className="divide-y divide-line/70 px-5">
                  <Row
                    label="Name"
                    value={profile.name}
                  />
                  <Row label="University" value={profile.university} />
                  <Row
                    label="Degree"
                    value={education.degree}
                  />
                  <Row label="Stack" value="[PLACEHOLDER: stack, e.g. React · TypeScript · Vite]" />
                  <Row label="Focus" value={profile.focus} />
                  <Row
                    label="Certifications"
                    value="[PLACEHOLDER: cert count]"
                  />
                  <Row
                    label="Status"
                    value="[PLACEHOLDER: status, e.g. Open to conversations]"
                    accent
                  />
                </dl>
                <div className="border-t border-line px-5 py-4">
                  <p className="font-display text-[17px] leading-tight text-muted">
                    <span className="text-phos">guest@ma</span>
                    <span className="text-muted">:</span>
                    <span className="text-mist">~</span>$ make things work
                    <span className="blink ml-1 inline-block h-[0.8em] w-[0.42em] translate-y-[0.05em] bg-phos" />
                  </p>
                </div>
              </div>
            </Reveal>
          </div>
        </div>
      </div>
    </section>
  );
}

function Row({
  label,
  value,
  accent = false,
}: {
  label: string;
  value: string;
  accent?: boolean;
}) {
  return (
    <div className="flex items-baseline justify-between gap-4 py-3">
      <dt className="tracked text-[9px] text-muted">{label}</dt>
      <dd
        className={`tnum text-right text-[13px] ${
          accent ? "text-amber glow-amber" : "text-mist"
        }`}
      >
        {value}
      </dd>
    </div>
  );
}

/* ------------------------------------------------------------------ */

export function Journey() {
  return (
    <section
      id="journey"
      className="mx-auto max-w-6xl px-6 py-24 md:px-10 md:py-32"
    >
      <SectionHead
        index="01"
        title="Journey"
        sub="[PLACEHOLDER: journey subtitle — what this log covers and how you think about it.]"
      />

      <div className="mt-14 grid gap-x-12 gap-y-12 lg:grid-cols-[minmax(0,1fr)_264px]">
        <div className="space-y-12">
          <Reveal>
            <div className="bevel bg-panel/55 p-6 md:p-8">
              <h3 className="flex items-center gap-3">
                <BriefcaseIcon className="text-phos" />
                <span className="font-display text-[30px] leading-none text-phos">
                  Experience
                </span>
                <span className="ml-2 tracked text-[9px] text-muted tnum">
                  {experience.length} entries
                </span>
              </h3>

              <ol className="mt-8">
                {experience.map((r, i) => (
                  <li
                    key={`${r.company}-${r.role}`}
                    className={`grid gap-x-8 gap-y-4 border-t border-line py-7 md:grid-cols-[186px_minmax(0,1fr)] ${
                      i === 0 ? "border-t-0 pt-0 md:pt-0" : ""
                    }`}
                  >
                    <div>
                      <p className="tracked text-[9px] tnum text-amber">
                        {r.period}
                      </p>
                      <h4 className="mt-2 text-[16px] font-medium leading-snug text-mist">
                        {r.company}
                      </h4>
                      <p className="mt-1 text-[13px] text-muted">{r.role}</p>
                    </div>
                    <ul className="space-y-2.5">
                      {r.bullets.map((b) => (
                        <li
                          key={b}
                          className="relative pl-5 text-[15px] leading-relaxed text-mist/85"
                        >
                          <span className="absolute left-0 top-[0.42em] text-phos">
                            ›
                          </span>
                          {b}
                        </li>
                      ))}
                    </ul>
                  </li>
                ))}
              </ol>
            </div>
          </Reveal>

          <Reveal>
            <div className="bevel bg-panel/55 p-6 md:p-8">
              <h3 className="flex items-center gap-3">
                <BoxIcon className="text-phos" />
                <span className="font-display text-[30px] leading-none text-phos">
                  Education
                </span>
              </h3>
              <div className="mt-7 grid gap-x-8 gap-y-3 border-t border-line pt-7 md:grid-cols-[186px_minmax(0,1fr)]">
                <p className="tracked text-[9px] tnum text-amber">Undergraduate</p>
                <div>
                  <h4 className="text-[16px] font-medium text-mist">
                    {education.school}
                  </h4>
                  <p className="mt-1 text-[15px] text-mist/80">
                    {education.degree}
                  </p>
                  <p className="mt-1 text-[13px] text-muted">{education.detail}</p>
                </div>
              </div>
            </div>
          </Reveal>
        </div>

        {/* sticky aside */}
        <Reveal className="lg:sticky lg:top-24 lg:h-fit">
          <div className="bevel bg-panel/55">
            <div className="border-b border-line px-5 py-3">
              <span className="tracked text-[9px] text-muted">Current focus</span>
            </div>
            <ul className="space-y-3 px-5 py-5">
              {[
                ["[PLACEHOLDER: focus 1]", "[PLACEHOLDER: focus 1 detail]"],
                ["[PLACEHOLDER: focus 2]", "[PLACEHOLDER: focus 2 detail]"],
                ["[PLACEHOLDER: focus 3]", "[PLACEHOLDER: focus 3 detail]"],
                ["[PLACEHOLDER: focus 4]", "[PLACEHOLDER: focus 4 detail]"],
              ].map(([k, v]) => (
                <li key={k}>
                  <p className="text-[13px] text-mist">{k}</p>
                  <p className="text-[11px] leading-relaxed text-muted">{v}</p>
                </li>
              ))}
            </ul>
            <div className="border-t border-line px-5 py-4">
              <p className="font-display text-[16px] leading-tight text-muted">
                <span className="text-phos">$</span> uptime
                <br />
                <span className="text-mist">
                  [PLACEHOLDER: uptime sentence, e.g. 2 years, 4 months, 0 crashes]
                </span>
                <span className="blink ml-1 inline-block h-[0.8em] w-[0.42em] translate-y-[0.05em] bg-phos" />
              </p>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */

export function Projects() {
  return (
    <section id="projects" className="relative isolate overflow-hidden">
      <div className="absolute inset-0 -z-10">
        <img
          src={bandImg}
          alt=""
          aria-hidden="true"
          className="h-full w-full object-cover object-center opacity-[0.24]"
        />
        <div className="absolute inset-0 bg-[linear-gradient(to_bottom,#0B0F0C_2%,rgba(11,15,12,0.82)_28%,rgba(11,15,12,0.86)_72%,#0B0F0C_100%)]" />
      </div>

      <div className="mx-auto max-w-6xl px-6 py-24 md:px-10 md:py-32">
        <SectionHead
          index="02"
          title="Projects"
          sub="[PLACEHOLDER: projects subtitle — what these three things are and why they matter.]"
        />

        <Reveal>
          <div className="mt-12">
            {/* directory header */}
            <div className="hidden grid-cols-[132px_minmax(0,1.05fr)_minmax(0,1.25fr)_184px] items-center gap-6 border-b border-line pb-2 md:grid">
              <span className="tracked text-[9px] text-muted">File</span>
              <span className="tracked text-[9px] text-muted">Name</span>
              <span className="tracked text-[9px] text-muted">Summary</span>
              <span className="tracked text-[9px] text-muted">Stack</span>
            </div>

            <ul>
              {projects.map((p, i) => (
                <li key={p.name}>
                  <SafeLink
                    href={p.href}
                    label={p.name}
                    className="group grid grid-cols-1 items-center gap-x-6 gap-y-4 border-b border-line py-6 transition-colors hover:bg-phos/[0.045] md:grid-cols-[132px_minmax(0,1.05fr)_minmax(0,1.25fr)_184px]"
                  >
                    <div className="bevel relative h-[72px] w-[132px] overflow-hidden bg-panel">
                      {p.image ? (
                        <img
                          src={p.image}
                          alt={`${p.name} — project thumbnail`}
                          loading="lazy"
                          className="h-full w-full object-cover opacity-80 transition-all duration-500 group-hover:scale-[1.06] group-hover:opacity-100"
                        />
                      ) : (
                        <div className="h-full w-full bg-panel/60" />
                      )}
                      <div className="absolute inset-0 bg-[linear-gradient(to_top,rgba(11,15,12,0.72),transparent_62%)]" />
                      <span className="tnum absolute bottom-1 left-1.5 text-[9px] text-phos">
                        {String(i + 1).padStart(2, "0")}
                      </span>
                    </div>

                    <div>
                      <p className="tracked text-[9px] text-phosdark transition-colors group-hover:text-phos">
                        {p.file}
                      </p>
                      <h3 className="mt-1.5 font-display text-[28px] leading-none text-mist transition-colors group-hover:text-phos glow">
                        {p.name}
                      </h3>
                    </div>

                    <p className="text-[15px] leading-relaxed text-mist/80">
                      {p.blurb}
                    </p>

                    <div className="flex flex-wrap items-center gap-2">
                      {p.tags.map((t) => (
                        <span
                          key={t}
                          className="border border-line px-2 py-1 text-[10px] text-muted transition-colors group-hover:border-phosdark group-hover:text-mist"
                        >
                          {t}
                        </span>
                      ))}
                      <ArrowIcon className="ml-auto text-muted transition-all group-hover:translate-x-[2px] group-hover:-translate-y-[2px] group-hover:text-phos md:ml-0" />
                    </div>
                  </SafeLink>
                </li>
              ))}
            </ul>
          </div>
        </Reveal>

        <ContributionGraph />
      </div>
    </section>
  );
}

function ContributionGraph() {
  const cells = useMemo(() => contributionGrid(), []);
  const months = [
    "Jan",
    "Feb",
    "Mar",
    "Apr",
    "May",
    "Jun",
    "Jul",
    "Aug",
    "Sep",
    "Oct",
    "Nov",
    "Dec",
  ];

  return (
    <Reveal>
      <SafeLink
        href={links.github}
        label="GitHub contributions"
        className="bevel group mt-12 block bg-panel/60 p-5 transition-colors hover:border-phosdark md:p-6"
      >
        <div className="flex flex-wrap items-baseline justify-between gap-3">
          <div>
            <p className="tracked text-[9px] text-muted">Contribution log</p>
            <p className="mt-1.5 font-display text-[26px] leading-none text-mist transition-colors group-hover:text-phos">
              {links.github.replace(/https?:\/\/github\.com\//, "")}
            </p>
          </div>
          <p className="tracked text-[9px] text-phosdark transition-colors group-hover:text-phos">
            Open profile ↗
          </p>
        </div>

        <div className="mt-5 overflow-x-auto pb-1">
          <div className="min-w-[620px]">
            <div className="mb-1.5 flex justify-between pr-1">
              {months.map((m) => (
                <span key={m} className="tracked text-[8px] text-muted">
                  {m}
                </span>
              ))}
            </div>
            <div className="grid grid-flow-col grid-rows-7 gap-[2px]">
              {cells.map((lvl, i) => (
                <span
                  key={i}
                  className="h-[9px] w-[9px] transition-transform duration-200 hover:scale-[1.35]"
                  style={{ backgroundColor: LEVELS[lvl] }}
                />
              ))}
            </div>
          </div>
        </div>

        <div className="mt-4 flex items-center gap-2">
          <span className="tracked text-[8px] text-muted">Less</span>
          {LEVELS.map((c) => (
            <span
              key={c}
              className="h-[9px] w-[9px]"
              style={{ backgroundColor: c }}
            />
          ))}
          <span className="tracked text-[8px] text-muted">More</span>
        </div>
      </SafeLink>
    </Reveal>
  );
}

/* ------------------------------------------------------------------ */

export function Certifications() {
  return (
    <section
      id="certifications"
      className="mx-auto max-w-6xl px-6 py-24 md:px-10 md:py-32"
    >
      <SectionHead
        index="03"
        title="Certifications"
        sub="[PLACEHOLDER: certifications subtitle — what these credentials are and how they map to the work above.]"
      />

      <Reveal>
        {certifications.length === 0 ? (
          <p className="mt-6 text-center text-muted/80">
            No certifications yet
          </p>
        ) : (
          <ol className="mt-12 border-t border-line md:columns-2 md:gap-x-12">
            {certifications.map((c, i) => (
              <li key={c.name} className="break-inside-avoid">
                <SafeLink
                  href={c.href}
                  label={c.name}
                  className="group flex items-start gap-4 border-b border-line py-4 transition-colors hover:bg-phos/[0.045]"
                >
                  <span className="tnum mt-[3px] text-[11px] text-amber/80">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-[15px] leading-snug text-mist transition-colors group-hover:text-phos">
                      {c.name}
                    </span>
                    <span className="mt-1 block text-[11px] tracking-[0.12em] text-muted uppercase">
                      {c.issuer}
                    </span>
                  </span>
                  <ArrowIcon className="mt-[3px] shrink-0 text-muted/70 transition-all group-hover:translate-x-[2px] group-hover:-translate-y-[2px] group-hover:text-phos" />
                </SafeLink>
              </li>
            ))}
          </ol>
        )}
      </Reveal>
    </section>
  );
}

/* ------------------------------------------------------------------ */

export function Contact() {
  return (
    <section id="contact" className="relative isolate overflow-hidden">
      <div className="absolute inset-0 -z-10">
        <img
          src={deskImg}
          alt=""
          aria-hidden="true"
          className="h-full w-full object-cover object-center opacity-[0.32]"
        />
        <div className="absolute inset-0 bg-[linear-gradient(to_bottom,#0B0F0C_0%,rgba(11,15,12,0.78)_38%,rgba(11,15,12,0.9)_100%)]" />
      </div>

      <div className="mx-auto max-w-6xl px-6 py-24 md:px-10 md:py-32">
        <Reveal>
          <div className="flex items-center gap-4">
            <span className="tracked text-[10px] tnum text-amber">
              04 / Contact
            </span>
            <span className="h-px flex-1 bg-line" />
          </div>
        </Reveal>

        <Reveal delay={0.08}>
          <h2 className="mt-8 max-w-[18ch] font-display text-[clamp(2.5rem,7vw,5.5rem)] leading-[0.92] text-phos glow">
            [PLACEHOLDER: contact headline, e.g. Ping me before my context window expires:]
          </h2>
        </Reveal>

        <Reveal delay={0.14}>
          <div className="mt-10 flex flex-wrap items-center gap-3">
            <SafeLink
              href={links.linkedin}
              label="LinkedIn"
              className="bevel group inline-flex items-center gap-2.5 bg-phos px-6 py-4 text-[14px] font-medium text-screen transition-all hover:-translate-y-[1px] hover:bg-phoslight"
            >
              <LinkedInIcon />
              LinkedIn
              <ArrowIcon className="transition-transform group-hover:translate-x-[2px] group-hover:-translate-y-[2px]" />
            </SafeLink>
            <SafeLink
              href={links.email}
              label="Email"
              target="_self"
              className="bevel group inline-flex items-center gap-2.5 bg-panel px-6 py-4 text-[14px] text-mist transition-all hover:-translate-y-[1px] hover:border-amber hover:text-amber"
            >
              <MailIcon />
              {links.emailPlain}
              <ArrowIcon className="transition-transform group-hover:translate-x-[2px] group-hover:-translate-y-[2px]" />
            </SafeLink>
          </div>
        </Reveal>

        <Reveal delay={0.2}>
          <div className="bevel-in mt-12 max-w-2xl bg-screen/70 px-5 py-5">
            <p className="font-display text-[18px] leading-relaxed text-muted">
              <span className="text-phos">guest@ma</span>
              <span className="text-muted">:</span>
              <span className="text-mist">~</span>$ ping [PLACEHOLDER: your handle]
              <br />
              <span className="text-mist">
                64 bytes from {links.emailPlain}: time=&lt;24h ttl=plenty
              </span>
              <br />
              <span className="text-phos">
                [PLACEHOLDER: ping response line, e.g. connection established]
              </span>
              <span className="blink ml-1 inline-block h-[0.85em] w-[0.42em] translate-y-[0.05em] bg-phos" />
            </p>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
