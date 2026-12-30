import Link from "next/link";
import type { ReactNode } from "react";

import { CoreframeWordmarkAtlas } from "@/components/brand/coreframe-wordmark-atlas";
import { CookieSettingsLink } from "@/components/consent/consent-banner";

/**
 * The page around every screen of the sign-up flow (owner, 30 Dec 2026):
 * /signup, /login, /auth/magic and /verify. Flat paper, the wordmark top left
 * (the one way back to the site), one narrow column, and the legal links in a
 * single line at the foot. Styles: app/flow.css.
 */
export function FlowShell({ children, aside, wide = false }: { children: ReactNode; aside?: ReactNode; wide?: boolean }) {
  return (
    <div className="cf-flow cf-flow-page">
      <header className="cf-flow-bar">
        <Link href="/" aria-label="COREFRAME Home" className="inline-flex min-h-11 items-center">
          <CoreframeWordmarkAtlas iconSize={22} animated={false} />
        </Link>
        {aside}
      </header>
      <main className={`cf-flow-main${wide ? " cf-flow-main--wide" : ""}`}>{children}</main>
      <footer className="cf-flow-foot">
        <span className="inline-flex min-h-11 items-center">© {new Date().getFullYear()} Coreframe Compute Labs</span>
        <Link href="/privacy-policy">Privacy</Link>
        <Link href="/terms-of-service">Terms</Link>
        <Link href="/refund-policy">Refunds</Link>
        <CookieSettingsLink />
      </footer>
    </div>
  );
}

/** Title and one line under it: the head of every flow screen. */
export function FlowHead({ title, sub, id }: { title: ReactNode; sub?: ReactNode; id?: string }) {
  return (
    <div className="cf-flow-head">
      <h1 id={id} className="cf-flow-title">{title}</h1>
      {sub ? <p className="cf-flow-sub">{sub}</p> : null}
    </div>
  );
}
