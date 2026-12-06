/**
 * The step marker of the "Build your workstation" builder (owner, 1 Dec 2026),
 * shared with the Add funds dialog (6 Dec 2026): an empty ring (with the step's
 * number when one is given) that fills blue with a check once the step is done.
 */

export function Check({ className = "h-3.5 w-3.5" }: { className?: string }) {
  return (
    <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className={className}>
      <path d="M3 8.5l3.2 3L13 4.5" />
    </svg>
  );
}

export function StepTick({ done, n }: { done: boolean; n?: number }) {
  return (
    <span
      aria-hidden="true"
      className={`relative grid h-6 w-6 flex-none place-items-center rounded-full border-2 transition-colors duration-200 motion-reduce:transition-none ${
        done ? "border-blue bg-blue text-white" : "border-rule-strong text-transparent"
      }`}
    >
      <Check />
      {n != null && !done ? (
        <span className="absolute inset-0 grid place-items-center text-[12px] leading-none font-semibold tabular-nums text-ink-2">{n}</span>
      ) : null}
    </span>
  );
}
