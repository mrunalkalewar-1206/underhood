"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Sparkles,
  Loader2,
  RotateCcw,
  FolderTree,
  Terminal,
  FileCode,
  Copy,
  Check,
  Plus,
  X,
  Wand2,
  Search,
} from "lucide-react";
import Workbench from "@/components/Workbench";
import type { ProjectItem } from "@/data/projects";

const WEBSITE_TYPES = [
  "E-Commerce Store",
  "Portfolio",
  "Dashboard / SaaS",
  "College Portal",
  "Blog / Magazine",
  "Booking / Agency",
] as const;

const TECH_OPTIONS = [
  "HTML5",
  "Vanilla CSS",
  "Tailwind CSS",
  "Bootstrap 5",
  "SASS / SCSS",
  "JavaScript",
  "TypeScript",
  "React",
  "Next.js",
  "Vue.js",
  "Node.js",
  "Python (Flask)",
  "PHP",
  "SQL / Supabase",
];

const PROMPT_HELPERS: Record<(typeof WEBSITE_TYPES)[number], string> = {
  "E-Commerce Store":
    "Build a modern e-commerce storefront for [your product, e.g. custom 3D printed phone cases]. Include a sticky navbar with logo & cart button, a bold hero banner with product showcase, a 6-product grid with real product images, prices & specs, category filter buttons, a clickable product detail modal, and a clean footer.",
  Portfolio:
    "Build a personal developer portfolio for [your name & degree]. Include a clean header with navigation links, an asymmetric hero with bio & resume button, a 4-project showcase grid with live previews & tech tags, a skills breakdown section, and a contact section.",
  "Dashboard / SaaS":
    "Build a clean analytics & tracker dashboard for [your topic, e.g. student expense & budget tracking]. Include a left sidebar navigation, 4 top KPI stat cards, a structured recent-activity table with status badges, category breakdown bars, and a quick-add form.",
  "College Portal":
    "Build a student college portal for [your subject/department]. Include a top nav with subject tabs, an announcement banner, a searchable notes & syllabus cards grid, an upcoming exam timetable table, and a faculty contact directory.",
  "Blog / Magazine":
    "Build an editorial tech & design magazine for [your niche]. Include a masthead header, a large featured lead article with high-res photography, a 3-column latest stories grid with read times, category tags, and a newsletter signup strip.",
  "Booking / Agency":
    "Build a curated travel / booking website for [your destinations or service]. Include a full-width hero with quick search bar, 4 destination cards with real location photos & top spots to visit, a transparent pricing/itinerary section, and a clickable booking modal.",
};

const STYLES = ["Editorial", "Glassmorphic", "Minimal", "Retro"] as const;
const LEVELS = ["Beginner", "Intermediate"] as const;
const STRUCTURE_OPTIONS = ["Single File", "Multi-File"] as const;
const OS_OPTIONS = ["Windows (PowerShell)", "Windows (CMD)", "macOS / Linux"] as const;
const NODE_OPTIONS = ["No Node (Pure HTML)", "Node 20 LTS / npm 10", "Node 22+ / npm 11"] as const;

interface BlueprintFile {
  path: string;
  description: string;
}

interface SetupCmd {
  step: string;
  command: string;
}

interface Blueprint extends Omit<ProjectItem, "filename" | "code"> {
  folderStructure: string;
  setupCommands: SetupCmd[];
  files: BlueprintFile[];
}

export default function BuildPage() {
  const [topic, setTopic] = useState("");
  const [websiteType, setWebsiteType] =
    useState<(typeof WEBSITE_TYPES)[number]>("E-Commerce Store");
  const [selectedTech, setSelectedTech] = useState<string[]>(["HTML5", "Vanilla CSS"]);
  const [techSearch, setTechSearch] = useState("");
  const [visualStyle, setVisualStyle] = useState<(typeof STYLES)[number]>("Editorial");
  const [difficulty, setDifficulty] = useState<(typeof LEVELS)[number]>("Beginner");
  const [projectStructure, setProjectStructure] =
    useState<(typeof STRUCTURE_OPTIONS)[number]>("Single File");
  const [os, setOs] = useState<(typeof OS_OPTIONS)[number]>("Windows (PowerShell)");
  const [nodeVersion, setNodeVersion] =
    useState<(typeof NODE_OPTIONS)[number]>("No Node (Pure HTML)");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [blueprint, setBlueprint] = useState<Blueprint | null >(null);

  const [activeFilePath, setActiveFilePath] = useState("");
  const [fileCodes, setFileCodes] = useState<Record<string, string>>({});
  const [fileLoading, setFileLoading] = useState(false);
  const [copiedCmd, setCopiedCmd] = useState<number | null>(null);

  const filteredTech = TECH_OPTIONS.filter((t) =>
    t.toLowerCase().includes(techSearch.trim().toLowerCase())
  );

  const toggleTech = (tech: string) => {
    setSelectedTech((prev) =>
      prev.includes(tech) ? prev.filter((item) => item !== tech) : [...prev, tech]
    );
  };

  const addCustomTech = () => {
    const trimmed = techSearch.trim();
    if (!trimmed) return;
    if (!selectedTech.includes(trimmed)) {
      setSelectedTech((prev) => [...prev, trimmed]);
    }
    setTechSearch("");
  };

  const applyHelperPrompt = () => {
    const base = PROMPT_HELPERS[websiteType];
    setTopic(`${base} Use a ${visualStyle} visual style.`);
  };

  const fetchFileCode = async (bp: Blueprint, file: BlueprintFile) => {
    setActiveFilePath(file.path);
    if (fileCodes[file.path]) return;

    setFileLoading(true);
    try {
      const res = await fetch("/api/generate-file", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          topic,
          websiteType,
          stack: bp.stack,
          visualStyle: bp.visualStyle,
          projectStructure,
          filePath: file.path,
          fileDescription: file.description,
          allFiles: bp.files,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to load file.");

      setFileCodes((prev) => ({ ...prev, [file.path]: data.code }));
    } catch (err) {
      setFileCodes((prev) => ({
        ...prev,
        [file.path]: `// Error loading ${file.path}: ${
          err instanceof Error ? err.message : "Try clicking this file tab again."
        }`,
      }));
    } finally {
      setFileLoading(false);
    }
  };

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!topic.trim()) return;
    if (selectedTech.length === 0) {
      setError("Please select at least one technology.");
      return;
    }

    setLoading(true);
    setError("");
    setFileCodes({});

    try {
      const res = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          topic,
          websiteType,
          selectedTech,
          visualStyle,
          difficulty,
          projectStructure,
          os,
          nodeVersion,
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Something went wrong.");

      const bp: Blueprint = data.blueprint;
      setBlueprint(bp);

      if (bp.files && bp.files.length > 0) {
        fetchFileCode(bp, bp.files[0]);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to generate blueprint.");
    } finally {
      setLoading(false);
    }
  };

  const copyCommand = async (cmd: string, idx: number) => {
    await navigator.clipboard.writeText(cmd);
    setCopiedCmd(idx);
    setTimeout(() => setCopiedCmd(null), 1500);
  };

  if (blueprint) {
    const activeCode =
      fileCodes[activeFilePath] ||
      (fileLoading
        ? `// Generating full, uncut code for ${activeFilePath}...`
        : `// Click a file above to generate its full code.`);

    const workbenchProject: ProjectItem = {
      ...blueprint,
      filename: activeFilePath || "index.html",
      code: activeCode,
    };

    return (
      <div className="min-h-screen bg-[#09090B] text-[#F4F4F5]">
        <div className="border-b border-cyan-500/20 bg-cyan-500/10 px-6 py-2.5">
          <div className="mx-auto flex max-w-7xl items-center justify-between">
            <span className="font-mono text-xs text-cyan-300">
              {projectStructure} Underhood Build · {blueprint.stack} · {os}
            </span>
            <button
              onClick={() => setBlueprint(null)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-cyan-500/40 bg-black/40 px-3 py-1 font-mono text-xs text-cyan-200 hover:bg-cyan-500/20 cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5"/>
              New Project
            </button>
          </div>
        </div>

        <section className="mx-auto max-w-7xl px-6 pt-6">
          <div className="grid gap-4 lg:grid-cols-12">
            <div className="lg:col-span-4 rounded-2xl border border-white/10 bg-white/[0.03] p-4">
              <div className="flex items-center gap-2 font-mono text-xs text-cyan-400 mb-3">
                <FolderTree className="h-4 w-4"/>
                Folder Structure
              </div>
              <pre className="overflow-x-auto font-mono text-xs text-zinc-300 leading-5">
                {blueprint.folderStructure}
              </pre>
            </div>

            <div className="lg:col-span-8 rounded-2xl border border-white/10 bg-white/[0.03] p-4">
              <div className="flex items-center gap-2 font-mono text-xs text-emerald-400 mb-3">
                <Terminal className="h-4 w-4"/>
                Copy-Paste Setup Commands ({os})
              </div>
              <div className="space-y-2">
                {blueprint.setupCommands?.map((item, idx) => (
                  <div
                    key={idx}
                    className="flex items-center justify-between gap-3 rounded-xl border border-white/10 bg-black/50 px-3 py-2"
                  >
                    <div className="min-w-0">
                      <p className="font-mono text-[11px] text-zinc-400">
                        {idx + 1}. {item.step}
                      </p>
                      <code className="block truncate font-mono text-xs text-cyan-200">
                        {item.command}
                      </code>
                    </div>
                    <button
                      onClick={() => copyCommand(item.command, idx)}
                      className="shrink-0 rounded-lg border border-white/10 bg-white/[0.04] p-1.5 text-zinc-300 hover:text-cyan-300 cursor-pointer"
                    >
                      {copiedCmd === idx ? (
                        <Check className="h-3.5 w-3.5 text-emerald-400"/>
                      ) : (
                        <Copy className="h-3.5 w-3.5"/>
                      )}
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="mt-6 flex flex-wrap items-center gap-2">
            <span className="mr-2 font-mono text-xs text-zinc-400">
              Project Files (click each file to load into Live Preview):
            </span>
            {blueprint.files.map((file) => {
              const isSelected = activeFilePath === file.path;
              const isLoaded = Boolean(fileCodes[file.path]);
              return (
                <button
                  key={file.path}
                  onClick={() => fetchFileCode(blueprint, file)}
                  disabled={fileLoading && isSelected}
                  className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 font-mono text-xs transition-all cursor-pointer ${
                    isSelected
                      ? "bg-cyan-400 text-black font-bold"
                      : "bg-white/[0.04] text-zinc-300 border border-white/10 hover:border-cyan-500/40"
                  }`}
                >
                  {fileLoading && isSelected ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin"/>
                  ) : (
                    <FileCode className="h-3.5 w-3.5"/>
                  )}
                  {file.path}
                  {isLoaded && !isSelected && (
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                  )}
                </button>
              );
            })}
          </div>
        </section>

        <Workbench
          project={workbenchProject}
          allFiles={fileCodes}
          onUpdateCode={(newCode) =>
            setFileCodes((prev) => ({ ...prev, [activeFilePath]: newCode }))
          }
        />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#09090B] text-[#F4F4F5]">
      <header className="border-b border-white/10 bg-[#09090B]/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-4xl items-center justify-between px-6 py-4">
          <Link className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/[0.03] px-3 py-1.5 font-mono text-xs text-zinc-300 hover:border-cyan-500/40 hover:text-white transition-colors" href="/">
            <ArrowLeft className="h-3.5 w-3.5"/>
            Back to Vault
          </Link>
          <span className="font-display text-lg font-bold text-white">
            underhood<span className="text-cyan-400">.</span>
          </span>
        </div>
      </header>

      <main className="mx-auto max-w-3xl px-6 py-12">
        <p className="font-mono text-xs uppercase tracking-widest text-cyan-400">
          Custom Project Engine
        </p>
        <h1 className="mt-3 font-display text-3xl sm:text-5xl font-bold tracking-tight text-white">
          Build your own project. <br />
          <span className="text-zinc-400">Pick your stack. Zero AI slop.</span>
        </h1>

        <form
          onSubmit={handleGenerate}
          className="mt-8 space-y-6 rounded-2xl border border-white/10 bg-white/[0.03] p-6 sm:p-8 backdrop-blur-md"
        >
          {/* Website Type */}
          <div>
            <label className="block font-mono text-xs uppercase tracking-wider text-zinc-400">
              1. Website Type
            </label>
            <div className="mt-2 flex flex-wrap gap-2">
              {WEBSITE_TYPES.map((type) => (
                <button
                  type="button"
                  key={type}
                  onClick={() => setWebsiteType(type)}
                  className={`rounded-lg px-3.5 py-2 font-mono text-xs transition-all cursor-pointer ${
                    websiteType === type
                      ? "bg-cyan-500/15 text-cyan-300 border border-cyan-500/50"
                      : "bg-white/[0.03] text-zinc-400 border border-white/10 hover:text-white"
                  }`}
                >
                  {type}
                </button>
              ))}
            </div>
          </div>

          {/* Multi-Select Tech Stack + Search */}
          <div>
            <div className="flex items-center justify-between">
              <label className="block font-mono text-xs uppercase tracking-wider text-zinc-400">
                2. Tech Stack (Multi-Select)
              </label>
              <span className="font-mono text-[11px] text-cyan-400">
                {selectedTech.length} selected
              </span>
            </div>

            {/* Search or Add Custom Tech */}
            <div className="mt-2 flex gap-2">
              <div className="relative flex-1">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-zinc-500"/>
                <input
                  type="text"
                  value={techSearch}
                  onChange={(e) => setTechSearch(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      addCustomTech();
                    }
                  }}
                  placeholder="Search or type a custom language/tool (e.g. Svelte, Three.js, Django)..."
                  className="w-full rounded-xl border border-white/10 bg-black/50 py-2 pl-9 pr-3 text-xs text-white placeholder:text-zinc-500 focus:border-cyan-500/60 focus:outline-none"
                />
              </div>
              {techSearch.trim() && (
                <button
                  type="button"
                  onClick={addCustomTech}
                  className="inline-flex items-center gap-1 rounded-xl border border-cyan-500/40 bg-cyan-500/15 px-3 py-2 font-mono text-xs text-cyan-300 hover:bg-cyan-500/25 cursor-pointer"
                >
                  <Plus className="h-3.5 w-3.5"/>
                  Add
                </button>
              )}
            </div>

            {/* Selected Custom Pills */}
            {selectedTech.length > 0 && (
              <div className="mt-2.5 flex flex-wrap gap-1.5">
                {selectedTech.map((tech) => (
                  <span
                    key={tech}
                    className="inline-flex items-center gap-1 rounded-full border border-cyan-500/40 bg-cyan-500/15 px-2.5 py-1 font-mono text-[11px] text-cyan-200"
                  >
                    {tech}
                    <button
                      type="button"
                      onClick={() => toggleTech(tech)}
                      className="hover:text-white cursor-pointer"
                    >
                      <X className="h-3 w-3"/>
                    </button>
                  </span>
                ))}
              </div>
            )}

            {/* Available Tech Options */}
            <div className="mt-3 flex flex-wrap gap-2">
              {filteredTech.map((tech) => {
                const isSelected = selectedTech.includes(tech);
                return (
                  <button
                    type="button"
                    key={tech}
                    onClick={() => toggleTech(tech)}
                    className={`rounded-lg px-3 py-1.5 font-mono text-xs transition-all cursor-pointer ${
                      isSelected
                        ? "bg-white text-black font-semibold"
                        : "bg-white/[0.03] text-zinc-400 border border-white/10 hover:text-white"
                    }`}
                  >
                    {tech}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Topic + Prompt Helper */}
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label className="block font-mono text-xs uppercase tracking-wider text-zinc-400">
                3. Describe Your Website
              </label>
              <button
                type="button"
                onClick={applyHelperPrompt}
                className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-500/40 bg-emerald-500/10 px-2.5 py-1 font-mono text-[11px] text-emerald-300 hover:bg-emerald-500/20 transition-colors cursor-pointer"
              >
                <Wand2 className="h-3 w-3"/>
                Fill Prompt Helper for {websiteType}
              </button>
            </div>
            <textarea
              rows={4}
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              placeholder="Click 'Fill Prompt Helper' above if you need a ready-made structure, or describe your own website sections & features..."
              className="mt-2 w-full rounded-xl border border-white/10 bg-black/50 p-4 text-sm text-white placeholder:text-zinc-500 focus:border-cyan-500/60 focus:outline-none focus:ring-1 focus:ring-cyan-500/40"
              required
            />
          </div>

          {/* Visual Style & Project Structure */}
          <div className="grid gap-6 sm:grid-cols-2">
            <div>
              <label className="block font-mono text-xs uppercase tracking-wider text-zinc-400">
                Visual Style
              </label>
              <div className="mt-2 flex flex-wrap gap-2">
                {STYLES.map((item) => (
                  <button
                    type="button"
                    key={item}
                    onClick={() => setVisualStyle(item)}
                    className={`rounded-lg px-3 py-2 font-mono text-xs transition-all cursor-pointer ${
                      visualStyle === item
                        ? "bg-white text-black font-semibold"
                        : "bg-white/[0.03] text-zinc-400 border border-white/10 hover:text-white"
                    }`}
                  >
                    {item}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block font-mono text-xs uppercase tracking-wider text-zinc-400">
                Project Structure
              </label>
              <div className="mt-2 flex flex-wrap gap-2">
                {STRUCTURE_OPTIONS.map((item) => (
                  <button
                    type="button"
                    key={item}
                    onClick={() => setProjectStructure(item)}
                    className={`rounded-lg px-4 py-2 font-mono text-xs transition-all cursor-pointer ${
                      projectStructure === item
                        ? "bg-cyan-500/15 text-cyan-300 border border-cyan-500/50"
                        : "bg-white/[0.03] text-zinc-400 border border-white/10 hover:text-white"
                    }`}
                  >
                    {item}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* OS, Node & Difficulty */}
          <div className="grid gap-6 sm:grid-cols-2">
            <div>
              <label className="block font-mono text-xs uppercase tracking-wider text-zinc-400">
                Your OS / Terminal
              </label>
              <div className="mt-2 flex flex-wrap gap-2">
                {OS_OPTIONS.map((item) => (
                  <button
                    type="button"
                    key={item}
                    onClick={() => setOs(item)}
                    className={`rounded-lg px-3 py-1.5 font-mono text-[11px] transition-all cursor-pointer ${
                      os === item
                        ? "bg-emerald-500/15 text-emerald-300 border border-emerald-500/50"
                        : "bg-white/[0.03] text-zinc-400 border border-white/10 hover:text-white"
                    }`}
                  >
                    {item}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block font-mono text-xs uppercase tracking-wider text-zinc-400">
                Node / npm Version
              </label>
              <div className="mt-2 flex flex-wrap gap-2">
                {NODE_OPTIONS.map((item) => (
                  <button
                    type="button"
                    key={item}
                    onClick={() => setNodeVersion(item)}
                    className={`rounded-lg px-3 py-1.5 font-mono text-[11px] transition-all cursor-pointer ${
                      nodeVersion === item
                        ? "bg-emerald-500/15 text-emerald-300 border border-emerald-500/50"
                        : "bg-white/[0.03] text-zinc-400 border border-white/10 hover:text-white"
                    }`}
                  >
                    {item}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div>
            <label className="block font-mono text-xs uppercase tracking-wider text-zinc-400">
              Difficulty Level
            </label>
            <div className="mt-2 flex flex-wrap gap-2">
              {LEVELS.map((item) => (
                <button
                  type="button"
                  key={item}
                  onClick={() => setDifficulty(item)}
                  className={`rounded-lg px-4 py-2 font-mono text-xs transition-all cursor-pointer ${
                    difficulty === item
                      ? "bg-emerald-500/15 text-emerald-300 border border-emerald-500/50"
                      : "bg-white/[0.03] text-zinc-400 border border-white/10 hover:text-white"
                  }`}
                >
                  {item}
                </button>
              ))}
            </div>
          </div>

          {error && (
            <div className="rounded-xl border border-red-500/40 bg-red-500/10 p-3 font-mono text-xs text-red-300">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-cyan-400 py-3.5 font-display text-sm font-bold text-black hover:bg-cyan-300 disabled:opacity-60 transition-colors cursor-pointer"
          >
            {loading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin"/>
                Generating {projectStructure.toLowerCase()} blueprint & setup...
              </>
            ) : (
              <>
                <Sparkles className="h-4 w-4"/>
                Generate {projectStructure} Project
              </>
            )}
          </button>
        </form>
      </main>
    </div>
  );
}