"use client";

import { useState } from "react";
import Link from "next/link";
import {
  Search,
  CheckCircle2,
  ArrowUpRight,
  Layers,
  Code2,
  Sparkles,
} from "lucide-react";
import { PROJECTS } from "@/data/projects";

const STACKS = ["All", "HTML/CSS/JS", "React", "Next.js"] as const;
const STYLES = ["All", "Editorial", "Glassmorphic", "Minimal", "Retro"] as const;

export default function HomePage() {
  const [query, setQuery] = useState("");
  const [selectedStack, setSelectedStack] = useState<string>("All");
  const [selectedStyle, setSelectedStyle] = useState<string>("All");

  const filteredProjects = PROJECTS.filter((project) => {
    const matchesQuery =
      project.title.toLowerCase().includes(query.toLowerCase()) ||
      project.tagline.toLowerCase().includes(query.toLowerCase());
    const matchesStack =
      selectedStack === "All" || project.stack === selectedStack;
    const matchesStyle =
      selectedStyle === "All" || project.visualStyle === selectedStyle;
    return matchesQuery && matchesStack && matchesStyle;
  });

  return (
    <div className="min-h-screen bg-[#09090B] text-[#F4F4F5]">
      <header className="sticky top-0 z-50 border-b border-white/10 bg-[#09090B]/80 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
          <Link href="/" className="flex items-center gap-2.5 group">
            <span className="font-mono text-sm font-bold text-cyan-400 tracking-tighter border border-cyan-500/40 bg-cyan-500/10 px-2 py-0.5 rounded">
              [ _ ]
            </span>
            <span className="font-display text-xl font-bold tracking-tight text-white">
              underhood<span className="text-cyan-400">.</span>
            </span>
          </Link>

          <nav className="flex items-center gap-4 sm:gap-6 text-sm text-zinc-400">
            <a href="#vault" className="hidden sm:inline hover:text-white transition-colors">
              The Vault
            </a>
            <Link
              href="/build"
              className="inline-flex items-center gap-1.5 rounded-xl bg-cyan-400 px-3.5 py-2 font-display text-xs font-bold text-black hover:bg-cyan-300 transition-colors"
            >
              <Sparkles className="h-3.5 w-3.5" />
              Build Custom
            </Link>
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-6 py-16 sm:py-24">
        <div className="max-w-3xl">
          <p className="mb-4 font-mono text-xs uppercase tracking-widest text-cyan-400">
            Zero AI slop · Built for real vivas
          </p>
          <h1 className="font-display text-4xl font-bold tracking-tight text-white sm:text-6xl leading-[1.1]">
            Real code. <br />
            <span className="text-zinc-400">Actually explained.</span>
          </h1>
          <p className="mt-6 text-base sm:text-lg text-zinc-400 leading-relaxed max-w-2xl">
            Stop submitting the exact same generic AI website as everyone else
            in your class. Pop the hood on verified projects, tweak them to make
            them yours, and walk into your viva knowing every line.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <Link
              href="/build"
              className="inline-flex items-center gap-2 rounded-xl bg-cyan-400 px-5 py-3 font-display text-sm font-bold text-black hover:bg-cyan-300 transition-colors"
            >
              <Sparkles className="h-4 w-4" />
              Build Your Custom Project
            </Link>
            <a
              href="#vault"
              className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-white/[0.03] px-5 py-3 font-mono text-xs text-zinc-200 hover:border-white/25 hover:text-white transition-colors"
            >
              Explore Verified Vault
            </a>
          </div>
        </div>

        <section id="vault" className="mt-16 space-y-6">
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div className="relative w-full md:max-w-md">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search projects (e.g. portfolio, tracker, notes)..."
                className="w-full rounded-xl border border-white/10 bg-white/[0.03] py-2.5 pl-10 pr-4 text-sm text-white placeholder:text-zinc-500 focus:border-cyan-500/60 focus:outline-none focus:ring-1 focus:ring-cyan-500/40"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <span className="mr-1 flex items-center gap-1 font-mono text-xs text-zinc-500">
                <Code2 className="h-3.5 w-3.5" /> Stack:
              </span>
              {STACKS.map((stack) => (
                <button
                  key={stack}
                  onClick={() => setSelectedStack(stack)}
                  className={`rounded-lg px-3 py-1.5 font-mono text-xs transition-all cursor-pointer ${
                    selectedStack === stack
                      ? "bg-cyan-500/15 text-cyan-300 border border-cyan-500/40"
                      : "bg-white/[0.03] text-zinc-400 border border-white/10 hover:border-white/20 hover:text-white"
                  }`}
                >
                  {stack}
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span className="mr-1 flex items-center gap-1 font-mono text-xs text-zinc-500">
              <Layers className="h-3.5 w-3.5" /> Visual Style:
            </span>
            {STYLES.map((style) => (
              <button
                key={style}
                onClick={() => setSelectedStyle(style)}
                className={`rounded-lg px-3 py-1.5 font-mono text-xs transition-all cursor-pointer ${
                  selectedStyle === style
                    ? "bg-white text-black font-semibold"
                    : "bg-white/[0.03] text-zinc-400 border border-white/10 hover:border-white/20 hover:text-white"
                }`}
              >
                {style}
              </button>
            ))}
          </div>

          <div className="grid gap-6 pt-4 sm:grid-cols-2 lg:grid-cols-3">
            {filteredProjects.map((project) => (
              <Link
                key={project.slug}
                href={`/projects/${project.slug}`}
                className="group flex flex-col justify-between rounded-2xl border border-white/10 bg-white/[0.03] p-6 backdrop-blur-md transition-all hover:border-cyan-500/40 hover:bg-white/[0.05]"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-0.5 font-mono text-[11px] text-emerald-400">
                      <CheckCircle2 className="h-3 w-3" />
                      Viva-Ready
                    </span>
                    <span className="font-mono text-xs text-zinc-500">
                      {project.visualStyle}
                    </span>
                  </div>

                  <h2 className="mt-4 font-display text-xl font-semibold text-white group-hover:text-cyan-300 transition-colors">
                    {project.title}
                  </h2>
                  <p className="mt-2 text-sm text-zinc-400 leading-relaxed">
                    {project.tagline}
                  </p>
                </div>

                <div className="mt-6 flex items-center justify-between border-t border-white/10 pt-4 font-mono text-xs text-zinc-400">
                  <div className="flex items-center gap-3">
                    <span className="text-cyan-400">{project.stack}</span>
                    <span>·</span>
                    <span>{project.vivaQuestionsCount} Viva Qs</span>
                  </div>
                  <ArrowUpRight className="h-4 w-4 text-zinc-500 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-cyan-400" />
                </div>
              </Link>
            ))}
          </div>
        </section>
      </main>
    </div>
  );
}