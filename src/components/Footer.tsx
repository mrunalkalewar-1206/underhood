import Link from "next/link";

export default function Footer() {
  return (
    <footer className="border-t border-white/10 bg-[#09090B] text-zinc-400">
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-6 py-8 sm:flex-row">
        <div className="flex items-center gap-2">
          <span className="font-mono text-xs font-bold text-cyan-400 border border-cyan-500/40 bg-cyan-500/10 px-1.5 py-0.5 rounded">
            [ _ ]
          </span>
          <span className="font-display text-sm font-bold text-white">
            underhood<span className="text-cyan-400">.</span>
          </span>
          <span className="font-mono text-xs text-zinc-500">
            © 2026
          </span>
        </div>

        <nav className="flex flex-wrap items-center justify-center gap-5 font-mono text-xs">
          <Link href="/" className="hover:text-white transition-colors">
            Vault
          </Link>
          <Link href="/build" className="hover:text-white transition-colors">
            Build Custom
          </Link>
          <Link href="/about" className="hover:text-white transition-colors">
            About
          </Link>
          <Link href="/privacy" className="hover:text-white transition-colors">
            Privacy Policy
          </Link>
          <Link href="/contact" className="hover:text-white transition-colors">
            Contact
          </Link>
        </nav>
      </div>
    </footer>
  );
}