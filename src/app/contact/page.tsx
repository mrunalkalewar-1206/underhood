import Link from "next/link";
import { ArrowLeft, Mail } from "lucide-react";

export default function ContactPage() {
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
        Contact Underhood
      </h1>
      <p className="mt-4 text-sm leading-relaxed">
        Have a project request, found a bug in a Vault template, or want to
        reach out about partnerships? Send us an email and we'll get back
        to you.
      </p>

      <div className="mt-6 inline-flex items-center gap-2.5 rounded-xl border border-white/10 bg-white/[0.03] px-4 py-3 font-mono text-xs text-cyan-300">
        <Mail className="h-4 w-4" />
        <span>support@underhood.dev</span>
      </div>
    </main>
  );
}