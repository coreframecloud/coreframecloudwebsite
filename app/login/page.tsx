import type { Metadata } from "next";
import LoginForm from "./login-form";
import { connection } from "next/server";

export const metadata: Metadata = {
  title: "Sign In",
  description: "Sign in to your Coreframe Cloud account or create a new one. GPU workstations on demand for architects and 3D artists.",
  alternates: { canonical: "/login" },
  // A sign-in form answers no search; keep it out of the index, follow links.
  robots: { index: false, follow: true },
};

export default async function LoginPage() {
  // A strict page (lib/page-policy.ts): rendered per request so Next can put
  // this request's CSP nonce on its scripts. Never prerender it: static HTML
  // has no nonce and the strict CSP would block it.
  await connection();

  return (
    <div className="relative min-h-screen text-ink">
      <div className="cf-aurora" />
      <main className="relative flex min-h-screen items-start justify-center px-4 pt-20 pb-10 sm:items-center sm:py-24">
        <LoginForm />
      </main>
    </div>
  );
}
