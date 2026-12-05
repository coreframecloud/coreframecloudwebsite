/**
 * Shared hover / pressed / selected states for choice controls (owner, 5 Dec 2026:
 * "consistent across our website for all selection and buy cards").
 *
 * Two families, both taken from the Build your workstation builder:
 *  - Chips (small pills or tiles that pick a value): selected = dark ink fill, like the
 *    builder's hour buttons. Unselected = paper with a grey hover fill.
 *  - Option cards (bigger radio cards with a title and details): selected = blue edge
 *    on a soft blue fill, like the builder's GPU cards and the top-up amounts.
 *
 * Only colour, border and motion live here. Size, radius and padding stay with each
 * component. cf-press / cf-lift (globals.css) give the press scale and the keyboard
 * focus ring, and stand still under reduced motion.
 */

/** A chip that picks a value. */
export function chipClass(on: boolean): string {
  return `cf-press border transition-colors ${
    on ? "border-ink bg-ink text-white" : "border-rule-strong bg-paper text-ink hover:bg-paper-2"
  }`;
}

/** A bigger radio card (title + details). */
export function optionCardClass(on: boolean): string {
  return `cf-lift border ${
    on ? "border-blue bg-blue-soft ring-1 ring-blue" : "border-rule bg-paper hover:border-blue/60"
  }`;
}
