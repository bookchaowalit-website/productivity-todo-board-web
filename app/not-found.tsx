"use client";

import Link from "next/link";
import { AppFoot, AppTop } from "@/components/app-shell";

// The not-found page keeps the app shell (skip link, top bar, footer) and answers with a 404 status.
// app-shell.tsx uses a client hook, so this page is a client component too (as app/page.tsx is).
export default function NotFound() {
  return (
    <div className="as">
      <a className="as-skip" href="#main">Skip to content</a>
      <AppTop name="Todo Board" tagline="Today’s tasks, highest priority first" />
      <main id="main" className="as-main as-skip-target">
        <h1>Page not found</h1>
        <p>This page does not exist. Go back to the <Link href="/">todo board</Link>.</p>
      </main>
      <AppFoot source="https://github.com/bookchaowalit-website/productivity-todo-board-web" />
    </div>
  );
}
