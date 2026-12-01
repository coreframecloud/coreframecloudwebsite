"use client";

import { useSyncExternalStore } from "react";
import { isSignedIn } from "@/lib/session";

/**
 * Is this visitor signed in, as far as this browser knows (lib/session.ts:
 * the cached user record; the API has the final word)?
 *
 *   null   not known yet: the server render and the first client pass
 *   true / false   once the browser has read its own storage
 *
 * `null` is the point (owner bug, 1 Dec 2026: signed-in visitors saw "Sign
 * up" and "Get started"). A component that renders the signed-out label on
 * the server shows it to a signed-in visitor until hydration; one that waits
 * for a wallet request shows it for longer. Draw nothing account-specific
 * while this is null, then the right thing at once.
 */
const subscribe = (cb: () => void) => {
  window.addEventListener("storage", cb);
  return () => window.removeEventListener("storage", cb);
};

export function useSignedIn(): boolean | null {
  return useSyncExternalStore<boolean | null>(subscribe, isSignedIn, () => null);
}
