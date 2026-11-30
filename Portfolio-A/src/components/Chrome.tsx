import { useEffect, useState, type ReactNode } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { nav, links } from "@/content/profile";

/* ------------------------------------------------------------------ */
/*  Hand-drawn marks & icons                                           */
/* ------------------------------------------------------------------ */

export function Monogram({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 48 48"
      className={className}
      role="img"
      aria-label="Mughees Aamir monogram"
    >
      <g fill="none" stroke="currentColor" strokeWidth="1.6">
        <path d="M12 5 H36 L43 12 V36 L36 43 H12 L5 36 V12 Z" />
        <path
          d="M13 9 H35 L39 13 V35 L35 39 H13 L9 35 V13 Z"
          strokeWidth="0.9"
          opacity="0.5"
        />
      </g>
      <g fill="currentColor">
        <rect x="0.5" y="15" width="4.5" height="1.8" />
        <rect x="0.5" y="23" width="4.5" height="1.8" />
        <rect x="0.5" y="31" width="4.5" height="1.8" />
        <rect x="43" y="15" width="4.5" height="1.8" />
        <rect x="43" y="23" width="4.5" height="1.8" />
        <rect x="43" y="31" width="4.5" height="1.8" />
        <rect x="15" y="0.5" width="1.8" height="4.5" />
        <rect x="23" y="0.5" width="1.8" height="4.5" />
        <rect x="31" y="0.5" width="1.8" height="4.5" />
        <rect x="15" y="43" width="1.8" height="4.5" />
        <rect x="23" y="43" width="1.8" height="4.5" />
        <rect x="31" y="43" width="1.8" height="4.5" />
      </g>
      <path
        d="M21.5 16.5 H15 V31.5 H21.5 M15 24 H19.8"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.1"
      />
      <path
        d="M25.2 16.5 L29.6 31.5 L34 16.5"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.1"
      />
    </svg>
  );
}

export function BriefcaseIcon({ className = "" }: { className?: string }) {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      className={className}
      aria-hidden="true"
    >
      <rect x="2" y="7" width="20" height="14" rx="2" ry="2" />
      <path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16" />
      <path d="M2 12h20" opacity="0.5" />
    </svg>
  );
}

export function BoxIcon({ className = "" }: { className?: string }) {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      className={className}
      aria-hidden="true"
    >
      <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z" />
      <polyline points="3.27 6.96 12 12.01 20.73 6.96" />
      <line x1="12" y1="22.08" x2="12" y2="12" />
    </svg>
  );
}

export function ArrowIcon({ className = "" }: { className?: string }) {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      className={className}
      aria-hidden="true"
    >
      <path d="M7 17 17 7" />
      <path d="M8 7h9v9" />
    </svg>
  );
}

export function MailIcon({ className = "" }: { className?: string }) {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      className={className}
      aria-hidden="true"
    >
      <rect x="2" y="4" width="20" height="16" rx="1.5" />
      <path d="m2.5 6 9.5 7 9.5-7" />
    </svg>
  );
}

export function LinkedInIcon({ className = "" }: { className?: string }) {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      className={className}
      aria-hidden="true"
    >
      <rect x="2.5" y="2.5" width="19" height="19" rx="2" />
      <path d="M7 10v7M7 7v.01M11.5 17v-4a2.5 2.5 0 0 1 5 0v4" />
    </svg>
  );
}

/* ------------------------------------------------------------------ */
/*  Links                                                              */
/* ------------------------------------------------------------------ */

/**
 * True only for hrefs that are actually navigable. Placeholder copy such as
 * "[PLACEHOLDER: Medium profile URL]" would otherwise send the browser to a
 * bogus relative URL on the dev server.
 */
export function isRealLink(href: string): boolean {
  return /^(https?:\/\/|mailto:|tel:|#)/i.test(href) && !/PLACEHOLDER/i.test(href);
}

/**
 * Renders a real anchor when the href is set, otherwise an inert, clearly
 * disabled control that says why it does nothing.
 */
export function SafeLink({
  href,
  children,
  className = "",
  target = "_blank",
  label,
}: {
  href: string;
  children: ReactNode;
  className?: string;
  target?: string;
  label: string;
}) {
  if (isRealLink(href)) {
    return (
      <a
        href={href}
        target={target}
        rel={target === "_blank" ? "noreferrer" : undefined}
        className={className}
      >
        {children}
      </a>
    );
  }
  return (
    <span
      role="link"
      aria-disabled="true"
      aria-label={`${label} — link not set yet`}
      title="This link is not set yet"
      className={`${className} cursor-not-allowed opacity-50`}
    >
      {children}
    </span>
  );
}

/* ------------------------------------------------------------------ */
/*  Motion helpers                                                     */
/* ------------------------------------------------------------------ */

export function Reveal({
  children,
  delay = 0,
  className = "",
  y = 20,
}: {
  children: ReactNode;
  delay?: number;
  className?: string;
  y?: number;
}) {
  const reduce = useReducedMotion();
  return (
    <motion.div
      className={className}
      initial={reduce ? undefined : { opacity: 0, y }}
      whileInView={reduce ? undefined : { opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-70px" }}
      transition={{ duration: 0.55, delay, ease: [0.2, 0.65, 0.3, 1] }}
    >
      {children}
    </motion.div>
  );
}

export function useTyped(text: string, speed = 70) {
  const reduce = useReducedMotion();
  const [n, setN] = useState(reduce ? text.length : 0);

  useEffect(() => {
    if (reduce) {
      setN(text.length);
      return;
    }
    setN(0);
    let i = 0;
    const id = window.setInterval(() => {
      i += 1;
      setN(i);
      if (i >= text.length) window.clearInterval(id);
    }, speed);
    return () => window.clearInterval(id);
  }, [text, speed, reduce]);

  return text.slice(0, n);
}

export function useActiveSection() {
  const [active, setActive] = useState("about");
  useEffect(() => {
    const els = nav
      .map((n) => document.getElementById(n.id))
      .filter(Boolean) as HTMLElement[];
    if (!els.length) return;
    const obs = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible[0]) setActive(visible[0].target.id);
      },
      { rootMargin: "-42% 0px -42% 0px", threshold: [0, 0.2, 0.5, 1] },
    );
    els.forEach((el) => obs.observe(el));
    return () => obs.disconnect();
  }, []);
  return active;
}

/* ------------------------------------------------------------------ */
/*  CRT glass — the material the whole page sits behind                */
/* ------------------------------------------------------------------ */

export function CRTOverlay() {
  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-[60]">
      <div className="scanlines absolute inset-0 opacity-[0.5]" />
      <div className="vignette absolute inset-0" />
      <div className="grain flicker absolute inset-0 opacity-[0.07] mix-blend-overlay" />
      <div className="sweep absolute inset-x-0 top-0 h-28 bg-[linear-gradient(to_bottom,transparent,rgba(57,255,122,0.05),rgba(57,255,122,0.11),transparent)]" />
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Status bar                                                         */
/* ------------------------------------------------------------------ */

function useClock() {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(id);
  }, []);
  return now.toLocaleTimeString("en-GB", { hour12: false });
}

export function StatusTop() {
  const time = useClock();
  return (
    <header className="fixed inset-x-0 top-0 z-40 h-9 border-b border-line bg-screen/92 backdrop-blur-[2px]">
      <div className="flex h-full items-center gap-4 px-4 font-display text-[15px] leading-none text-muted sm:px-6">
        <a
          href="#about"
          className="flex items-center gap-2 text-phos transition-colors hover:text-phoslight"
        >
          <Monogram className="h-4 w-4" />
          <span className="tracked text-[10px]">MA · Portfolio</span>
        </a>
        <span className="hidden h-3 w-px bg-line sm:block" />
        <span className="hidden items-center gap-2 sm:flex">
          <span className="blink inline-block h-1.5 w-1.5 bg-phos" />
          <span className="tracked text-[10px] text-phosdark">Status: Online</span>
        </span>
        <span className="ml-auto hidden text-[11px] tnum text-muted md:inline">
          MEM 640K OK · CPU 4.77MHz · LINK STABLE
        </span>
        <span className="ml-auto text-[13px] tnum text-mist md:ml-6">{time}</span>
        <span className="tracked hidden text-[9px] text-muted sm:inline">PKT</span>
      </div>
    </header>
  );
}

/* ------------------------------------------------------------------ */
/*  Sticky terminal rail                                               */
/* ------------------------------------------------------------------ */

export function MobileNav() {
  const active = useActiveSection();
  return (
    <nav
      aria-label="Section index"
      className="fixed inset-x-0 top-9 z-40 flex h-8 items-stretch gap-1 overflow-x-auto border-b border-line bg-screen/94 px-3 backdrop-blur-[2px] lg:hidden"
    >
      {nav.map((item) => {
        const on = active === item.id;
        return (
          <a
            key={item.id}
            href={`#${item.id}`}
            className={`flex shrink-0 items-center gap-1.5 px-2.5 font-display text-[15px] leading-none transition-colors ${
              on ? "text-phos" : "text-muted"
            }`}
          >
            <span className="tnum text-[9px] opacity-70">{item.index}</span>
            {item.label}
          </a>
        );
      })}
    </nav>
  );
}

export function Rail() {
  const active = useActiveSection();
  return (
    <nav
      aria-label="Section index"
      className="fixed bottom-0 left-0 top-9 z-30 hidden w-56 flex-col border-r border-line bg-screen/70 backdrop-blur-[1px] lg:flex"
    >
      <div className="px-6 pb-5 pt-7">
        <p className="tracked text-[9px] text-muted">Index</p>
        <p className="mt-2 font-display text-[26px] leading-none text-mist">
          directory
          <span className="blink text-phos">_</span>
        </p>
      </div>

      <ul className="px-3">
        {nav.map((item) => {
          const on = active === item.id;
          return (
            <li key={item.id}>
              <a
                href={`#${item.id}`}
                className={`group flex items-baseline gap-3 border-l-2 px-3 py-2.5 transition-colors ${
                  on
                    ? "border-phos bg-phos/8 text-phos"
                    : "border-transparent text-muted hover:border-line hover:text-mist"
                }`}
              >
                <span className="tnum text-[10px] opacity-70">{item.index}</span>
                <span className="font-display text-[19px] leading-none">
                  {item.label}
                </span>
                {on && (
                  <span className="blink ml-auto inline-block h-3 w-[6px] bg-phos" />
                )}
              </a>
            </li>
          );
        })}
      </ul>

      <div className="mt-auto space-y-3 border-t border-line px-6 py-6">
        <Readout label="Uptime" value="[PLACEHOLDER: uptime, e.g. 99.98%]" />
        <Readout label="Focus" value="[PLACEHOLDER: focus, e.g. AI / Web]" />
        <Readout label="Certs" value="[PLACEHOLDER: cert count]" />
        <Readout label="Node" value="[PLACEHOLDER: node, e.g. 07 · Stable]" />
      </div>
    </nav>
  );
}

function Readout({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-baseline justify-between gap-2">
      <span className="tracked text-[9px] text-muted">{label}</span>
      <span className="tnum text-[13px] text-mist">{value}</span>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Footer bar                                                         */
/* ------------------------------------------------------------------ */

export function FooterBar() {
  return (
    <footer className="border-t border-line bg-screen">
      <div className="mx-auto flex max-w-6xl flex-col gap-3 px-6 py-6 text-[11px] text-muted sm:flex-row sm:items-center sm:justify-between md:px-10">
        <p className="tnum">
          © [PLACEHOLDER: year] Mughees Aamir — rendered on a phosphor display.
        </p>
        <p className="flex items-center gap-3">
          <span className="tracked text-[9px] text-phosdark">
            Built with caffeine and CI/CD
          </span>
          <a
            href="#about"
            className="tracked border border-line px-2 py-1 text-[9px] text-mist transition-colors hover:border-phos hover:text-phos"
          >
            Top ↑
          </a>
        </p>
      </div>
    </footer>
  );
}

export function ContactLinksRow() {
  return (
    <span className="flex flex-wrap items-center gap-3">
      <SafeLink
        href={links.linkedin}
        label="LinkedIn"
        className="bevel inline-flex items-center gap-2 bg-panel px-4 py-2.5 text-[13px] text-mist transition-all hover:-translate-y-[1px] hover:border-phos hover:text-phos"
      >
        <LinkedInIcon /> LinkedIn
      </SafeLink>
      <SafeLink
        href={links.email}
        label="Email"
        target="_self"
        className="bevel inline-flex items-center gap-2 bg-panel px-4 py-2.5 text-[13px] text-mist transition-all hover:-translate-y-[1px] hover:border-amber hover:text-amber"
      >
        <MailIcon /> Email
      </SafeLink>
    </span>
  );
}
