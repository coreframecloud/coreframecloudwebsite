"use client";

import { useSyncExternalStore } from "react";

import { peekReturnPath, safeReturnPath } from "@/lib/return-path";
import { signupStepsFor } from "@/lib/signup-steps";

const noop = () => () => {};

function returnPath(): string | null {
  try {
    return safeReturnPath(new URLSearchParams(window.location.search).get("next")) ?? peekReturnPath();
  } catch {
    return null;
  }
}

/**
 * Where the customer is in sign-up (30 Dec 2026 redesign of the strip): the
 * step's name and "2 of 4" on one line, a segmented hairline under it. Ink
 * only; the screen's one yellow is kept for Pay. Step names come from
 * lib/signup-steps.ts (Email, Mobile, Pay, Download, or a shorter set when
 * the customer is headed back to a CFD job or Studio).
 */
export function FlowProgress({
  current,
  gpuFlowOnly = false,
  className,
}: {
  current: number;
  /** Nothing for a customer headed elsewhere (CFD, Studio): pay and download are not their steps. */
  gpuFlowOnly?: boolean;
  className?: string;
}) {
  const path = useSyncExternalStore(noop, returnPath, () => null);
  const steps = signupStepsFor(path);
  if (gpuFlowOnly && steps.length !== 4) return null;
  const total = steps.length;
  const shown = Math.min(Math.max(current, 1), total);
  const allDone = current > total;
  return (
    <nav aria-label={`Sign-up progress: step ${shown} of ${total}`} className={`cf-flow-steps ${className ?? ""}`}>
      <div className="cf-flow-steps-row" aria-hidden>
        <b>{allDone ? "Done" : steps[shown - 1]}</b>
        <span>{allDone ? `${total} of ${total}` : `${shown} of ${total}`}</span>
      </div>
      <ol style={{ gridTemplateColumns: `repeat(${total}, minmax(0, 1fr))` }}>
        {steps.map((name, i) => (
          <li key={name} data-on={i + 1 <= current ? "" : undefined} aria-current={i + 1 === current ? "step" : undefined}>
            <span className="sr-only">{name}{i + 1 < current ? " (done)" : ""}</span>
          </li>
        ))}
      </ol>
    </nav>
  );
}
