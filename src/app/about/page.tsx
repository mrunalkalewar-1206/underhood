import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export default function AboutPage() {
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
        About Underhood
      </h1>
      <div className="mt-6 space-y-4 text-sm leading-relaxed">
        <p>
          Underhood is a student-first web development platform built to replace
          generic, copy-paste AI templates with clean, readable, and tested code.
        </p>
        <p>
          Every project—whether from our curated Vault or generated through our
          Custom Project Engine—comes with plain-English line breakdowns,
          customization tweaks, live browser previews, and practical viva
          examiner questions so students genuinely understand what they submit.
        </p>
      </div>
    </main>
  );
}