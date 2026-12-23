import type { ReactNode } from "react";

/**
 * App shell building blocks (styles in app/app-shell.css). Copy both files into the next
 * list-style app; see APP-SHELL.md for the page structure.
 */

export const PlusIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14" /></svg>
);

export type Tone = "green" | "amber" | "grey" | "red";

export function AppTop({ name, tagline }: { name: string; tagline: string }) {
  return (
    <header className="as-top">
      <div className="as-brand">{name}<small>{tagline}</small></div>
      <nav aria-label="Site">
        <a href="https://bookchaowalit.com/">Bookchaowalit</a>
      </nav>
    </header>
  );
}

export function AppFoot({ source }: { source: string }) {
  return (
    <footer className="as-foot">
      <a href="https://bookchaowalit.com/">More projects</a>
      <a href={source}>Source</a>
      <a href="https://bookchaowalit.com/privacy">Privacy</a>
      <a href="https://monitor.bookchaowalit.com/">Status</a>
    </footer>
  );
}

/** One entry in the sidebar list of lists. `unit` names what the count counts (e.g. "open"), shown after it; `area` lets the site colour the entry. */
export function ListButton({ label, count, unit, tone, area, current, onSelect }: { label: string; count: number; unit?: string; tone?: Tone; area?: string; current: boolean; onSelect: () => void }) {
  return (
    <li data-area={area}>
      <button type="button" aria-current={current ? "true" : undefined} onClick={onSelect}>
        <span>{tone ? <span className="as-dot" data-tone={tone} aria-hidden="true" /> : null}{label}</span>
        <span className="as-count">{count}{unit ? ` ${unit}` : null}</span>
      </button>
    </li>
  );
}

export function Pill({ tone, children }: { tone: Tone; children: ReactNode }) {
  return <span className="as-pill" data-tone={tone}>{children}</span>;
}
