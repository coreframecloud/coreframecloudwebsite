import type { Metadata } from "next";
import EndSessions from "./end-sessions";

// Owner, 17 Dec 2026: the idle-session WhatsApp and email link here so a customer can sign in and
// end every running session from their phone, without Coreframe Cloud Connect. A static page: the
// session list and the end call run in the browser with the customer's own sign-in cookie
// (GET /me/sessions, POST /me/sessions/end-all; /sessions/* needs Connect's device lease), so it costs no server CPU.
export const metadata: Metadata = {
  title: "End my sessions",
  description: "Sign in and end any Coreframe workstation session that is still running.",
  robots: { index: false, follow: false },
};

export default function Page() {
  return <EndSessions />;
}
