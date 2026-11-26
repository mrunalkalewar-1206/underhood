import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export default function PrivacyPage() {
  return (
    <main className="mx-auto max-w-3xl px-6 py-16 text-zinc-300">
      <Link
        href="/"
        className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/[0.03] px-3 py-1.5 font-mono text-xs text-zinc-300 hover:border-cyan-500/40 hover:text-white transition-colors"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        Back to Vault
      </Link>

      <h1 className="mt-8 font-display text-3xl sm:text-4xl font-bold text-white">
        Privacy Policy
      </h1>
      <p className="mt-2 font-mono text-xs text-zinc-500">
        Last updated: November 2026
      </p>

      <div className="mt-6 space-y-5 text-sm leading-relaxed">
        <section>
          <h2 className="font-display text-base font-semibold text-white">
            1. Information We Collect
          </h2>
          <p className="mt-1">
            Underhood does not require account registration to browse the Vault
            or generate starter projects. Prompts you enter in the Custom Builder
            or Mentor Chat are processed only to generate your requested code and
            explanations.
          </p>
        </section>

        <section>
          <h2 className="font-display text-base font-semibold text-white">
            2. Cookies & Advertising (Google AdSense)
          </h2>
          <p className="mt-1">
            We may use third-party advertising partners, including Google
            AdSense, to keep Underhood free for students. Google uses cookies to
            serve ads based on a user's prior visits to this website or
            other websites. You can opt out of personalized advertising by
            visiting Google's Ads Settings.
          </p>
        </section>

        <section>
          <h2 className="font-display text-base font-semibold text-white">
            3. Local Files & Uploaded Images
          </h2>
          <p className="mt-1">
            Images you upload in the Workbench Image Manager are processed
            directly inside your browser and are never stored on our servers.
          </p>
        </section>
      </div>
    </main>
  );
}