"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import JSZip from "jszip";
import {
  ArrowLeft,
  Check,
  Copy,
  Code2,
  Wrench,
  GraduationCap,
  CheckCircle2,
  AlertTriangle,
  MessageSquare,
  Send,
  Loader2,
  Eye,
  Download,
  Image as ImageIcon,
  Upload,
} from "lucide-react";
import type { ProjectItem } from "@/data/projects";

type TabType = "hood" | "tweak" | "viva" | "images" | "chat";
type LeftView = "code" | "preview";

interface ChatMessage {
  role: "user" | "assistant";
  text: string;
}

interface DetectedImage {
  index: number;
  src: string;
  alt: string;
}

interface WorkbenchProps {
  project: ProjectItem;
  allFiles?: Record<string, string>;
  onUpdateCode?: (newCode: string) => void;
}

export default function Workbench({
  project,
  allFiles,
  onUpdateCode,
}: WorkbenchProps) {
  const [activeTab, setActiveTab] = useState<TabType>("hood");
  const [leftView, setLeftView] = useState<LeftView>("code");
  const [highlightedLines, setHighlightedLines] = useState<[number, number] | null>(
    project.breakdowns[0]?.lines ?? null
  );
  const [copied, setCopied] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const [urlDrafts, setUrlDrafts] = useState<Record<number, string>>({});

  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      role: "assistant",
      text: `Hey! I'm your Underhood Mentor for "${project.title}". Ask me to explain any line, fix a bug, or change the design—I'll update ${project.filename} and the Live Preview automatically. Want to swap the sample photos? Click the "Images" tab above!`,
    },
  ]);
  const [chatInput, setChatInput] = useState("");
  const [chatLoading, setChatLoading] = useState(false);

  const codeLines = project.code.split("\n");

  // Automatically detect all <img> tags in the active file
  const detectedImages = useMemo<DetectedImage[]>(() => {
    const imgTags = project.code.match(/<img\b[^>]*>/gi) || [];
    const list: DetectedImage[] = [];

    imgTags.forEach((tag, idx) => {
      const srcMatch = tag.match(/src=["']([^"']+)["']/i);
      const altMatch = tag.match(/alt=["']([^"']*)["']/i);
      if (srcMatch?.[1]) {
        list.push({
          index: idx,
          src: srcMatch[1],
          alt: altMatch?.[1] || `Image ${idx + 1}`,
        });
      }
    });

    return list;
  }, [project.code]);

  const replaceImageAtIndex = (targetIndex: number, newSrc: string) => {
    if (!onUpdateCode || !newSrc.trim()) return;
    let currentIdx = 0;

    const updatedCode = project.code.replace(/<img\b[^>]*>/gi, (tag) => {
      const hasSrc = /src=["']([^"']+)["']/i.test(tag);
      if (!hasSrc) return tag;

      const isTarget = currentIdx === targetIndex;
      currentIdx += 1;

      if (!isTarget) return tag;
      return tag.replace(/src=["']([^"']+)["']/i, `src="${newSrc.trim()}"`);
    });

    onUpdateCode(updatedCode);
    setLeftView("preview");
  };

  const handleFileUpload = (targetIndex: number, file: File | undefined) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        replaceImageAtIndex(targetIndex, reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const previewSrcDoc = useMemo(() => {
    const htmlKey = allFiles
      ? Object.keys(allFiles).find((k) => k.endsWith(".html"))
      : undefined;
    const cssKey = allFiles
      ? Object.keys(allFiles).find((k) => k.endsWith(".css"))
      : undefined;
    const jsKey = allFiles
      ? Object.keys(allFiles).find((k) => k.endsWith(".js"))
      : undefined;

    let html = htmlKey
      ? allFiles![htmlKey]
      : project.filename.endsWith(".html")
      ? project.code
      : "";

    if (!html) return null;

    if (cssKey && allFiles?.[cssKey]) {
      const styleTag = `<style>\n${allFiles[cssKey]}\n</style>`;
      html = html.includes("</head>")
        ? html.replace("</head>", `${styleTag}\n</head>`)
        : `${styleTag}\n${html}`;
    }

    if (jsKey && allFiles?.[jsKey]) {
      const scriptTag = `<script>\n${allFiles[jsKey]}\n</script>`;
      html = html.includes("</body>")
        ? html.replace("</body>", `${scriptTag}\n</body>`)
        : `${html}\n${scriptTag}`;
    }

    return html;
  }, [allFiles, project.code, project.filename]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(project.code);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  const handleDownloadZip = async () => {
    if (downloading) return;
    setDownloading(true);

    try {
      const zip = new JSZip();

      const filesToBundle =
        allFiles && Object.keys(allFiles).length > 0
          ? allFiles
          : { [project.filename]: project.code };

      for (const [filePath, fileContent] of Object.entries(filesToBundle)) {
        zip.file(filePath, fileContent);
      }

      const guideLines = [
        `==================================================`,
        `UNDERHOOD SUBMISSION KIT — ${project.title.toUpperCase()}`,
        `==================================================`,
        `Stack: ${project.stack} | Style: ${project.visualStyle} | Level: ${project.difficulty}`,
        `Summary: ${project.tagline}`,
        ``,
        `--- 1. UNDER THE HOOD (CODE BREAKDOWN) ---`,
        ...project.breakdowns.flatMap((b, i) => [
          `${i + 1}. ${b.title} (Lines ${b.lines[0]}-${b.lines[1]})`,
          `   What it does: ${b.explanation}`,
          `   If deleted: ${b.ifDeleted}`,
          ``,
        ]),
        `--- 2. MAKE IT YOURS (CUSTOMIZATION TWEAKS) ---`,
        ...project.tweaks.flatMap((t, i) => [
          `${i + 1}. ${t.title} (Line ${t.line})`,
          `   How: ${t.instruction}`,
          `   Example: ${t.example}`,
          ``,
        ]),
        `--- 3. VIVA EXAMINER QUESTIONS & ANSWERS ---`,
        ...project.vivaQuestions.flatMap((vq, i) => [
          `Q${i + 1}: ${vq.question}`,
          `A${i + 1}: ${vq.answer}`,
          ``,
        ]),
        `--- 4. PRESENTATION (PPT) SLIDE BLUEPRINT ---`,
        ...project.slides.map((s) => `- ${s}`),
        ``,
        `Generated with Underhood — Real code. Actually explained.`,
      ];

      zip.file("VIVA-AND-PPT-GUIDE.txt", guideLines.join("\n"));

      const blob = await zip.generateAsync({ type: "blob" });
      const safeName = project.title
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "");

      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `${safeName || "underhood-project"}-kit.zip`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
    } catch (err) {
      console.error("ZIP download error:", err);
    } finally {
      setDownloading(false);
    }
  };

  const handleSendChat = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = chatInput.trim();
    if (!trimmed || chatLoading) return;

    const updatedMessages: ChatMessage[] = [
      ...messages,
      { role: "user", text: trimmed },
    ];
    setMessages(updatedMessages);
    setChatInput("");
    setChatLoading(true);

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          code: project.code,
          filename: project.filename,
          title: project.title,
          stack: project.stack,
          messages: updatedMessages,
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Chat failed");

      if (data.updatedCode && onUpdateCode) {
        onUpdateCode(data.updatedCode);
        if (previewSrcDoc) setLeftView("preview");
      }

      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          text: data.updatedCode
            ? `${data.reply}\n\n[Updated ${project.filename} & Live Preview]`
            : data.reply,
        },
      ]);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          text:
            err instanceof Error
              ? `Error: ${err.message}`
              : "Couldn't reach the Mentor right now. Try again.",
        },
      ]);
    } finally {
      setChatLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#09090B] text-[#F4F4F5]">
      {/* Top Bar */}
      <header className="sticky top-0 z-50 border-b border-white/10 bg-[#09090B]/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-6 py-4">
          <div className="flex items-center gap-4">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/[0.03] px-3 py-1.5 font-mono text-xs text-zinc-300 hover:border-cyan-500/40 hover:text-white transition-colors"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Vault
            </Link>
            <div>
              <h1 className="font-display text-base sm:text-lg font-bold text-white">
                {project.title}
              </h1>
              <p className="hidden sm:block font-mono text-xs text-zinc-400">
                {project.stack} · {project.visualStyle} · {project.difficulty}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <span className="hidden md:inline-flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 font-mono text-xs text-emerald-400">
              <CheckCircle2 className="h-3.5 w-3.5" />
              Tested & Viva-Ready
            </span>
            <button
              onClick={handleDownloadZip}
              disabled={downloading}
              className="inline-flex items-center gap-1.5 rounded-xl bg-cyan-400 px-3.5 py-2 font-display text-xs font-bold text-black hover:bg-cyan-300 disabled:opacity-60 transition-colors cursor-pointer"
            >
              {downloading ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Download className="h-3.5 w-3.5" />
              )}
              Download Kit (.zip)
            </button>
          </div>
        </div>
      </header>

      {/* Split-Screen Workbench */}
      <main className="mx-auto grid max-w-7xl gap-6 px-6 py-8 lg:grid-cols-12">
        {/* Left Pane: Code + Live Preview Toggle */}
        <section className="lg:col-span-7 flex flex-col rounded-2xl border border-white/10 bg-[#0D0D10] overflow-hidden">
          <div className="flex items-center justify-between border-b border-white/10 bg-white/[0.02] px-4 py-2.5 gap-2">
            <div className="flex items-center gap-2">
              <button
                onClick={() => setLeftView("code")}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 font-mono text-xs transition-all cursor-pointer ${
                  leftView === "code"
                    ? "bg-cyan-500/15 text-cyan-300 border border-cyan-500/40"
                    : "text-zinc-400 hover:text-white"
                }`}
              >
                <Code2 className="h-3.5 w-3.5" />
                {project.filename} ({codeLines.length})
              </button>
              <button
                onClick={() => setLeftView("preview")}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 font-mono text-xs transition-all cursor-pointer ${
                  leftView === "preview"
                    ? "bg-emerald-500/15 text-emerald-300 border border-emerald-500/40"
                    : "text-zinc-400 hover:text-white"
                }`}
              >
                <Eye className="h-3.5 w-3.5" />
                Live Preview
              </button>
            </div>

            <button
              onClick={handleCopy}
              className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/[0.04] px-3 py-1.5 font-mono text-xs text-zinc-200 hover:border-cyan-500/40 hover:text-cyan-300 transition-colors cursor-pointer"
            >
              {copied ? (
                <>
                  <Check className="h-3.5 w-3.5 text-emerald-400" />
                  Copied
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" />
                  Copy Code
                </>
              )}
            </button>
          </div>

          {leftView === "code" ? (
            <div className="overflow-auto max-h-[78vh] p-4 font-mono text-xs sm:text-[13px] leading-6">
              {codeLines.map((line, idx) => {
                const lineNumber = idx + 1;
                const isHighlighted =
                  highlightedLines !== null &&
                  lineNumber >= highlightedLines[0] &&
                  lineNumber <= highlightedLines[1];

                return (
                  <div
                    key={lineNumber}
                    className={`flex px-2 rounded transition-colors ${
                      isHighlighted
                        ? "bg-cyan-500/15 border-l-2 border-cyan-400 text-white"
                        : "text-zinc-300"
                    }`}
                  >
                    <span className="w-9 shrink-0 select-none text-right pr-4 text-zinc-600">
                      {lineNumber}
                    </span>
                    <pre className="whitespace-pre">{line || " "}</pre>
                  </div>
                );
              })}
            </div>
          ) : previewSrcDoc ? (
            <iframe
              title="Underhood Live Preview"
              srcDoc={previewSrcDoc}
              sandbox="allow-scripts allow-forms allow-modals"
              className="h-[78vh] w-full bg-white"
            />
          ) : (
            <div className="flex h-[78vh] items-center justify-center p-8 text-center font-mono text-xs text-zinc-400">
              Live Preview is available for HTML/CSS/JS projects. For React/Next.js/Python projects, use the Setup Commands and Download Kit (.zip) to run locally.
            </div>
          )}
        </section>

        {/* Right Pane: 5 Interactive Tabs */}
        <section className="lg:col-span-5 flex flex-col rounded-2xl border border-white/10 bg-white/[0.03] backdrop-blur-md overflow-hidden">
          <div className="grid grid-cols-5 border-b border-white/10 bg-white/[0.02] p-1.5 gap-1">
            <button
              onClick={() => setActiveTab("hood")}
              className={`flex items-center justify-center gap-1 rounded-xl py-2 font-mono text-[11px] transition-all cursor-pointer ${
                activeTab === "hood"
                  ? "bg-cyan-500/15 text-cyan-300 border border-cyan-500/40"
                  : "text-zinc-400 hover:text-white"
              }`}
            >
              <Code2 className="h-3.5 w-3.5" />
              Hood
            </button>
            <button
              onClick={() => setActiveTab("tweak")}
              className={`flex items-center justify-center gap-1 rounded-xl py-2 font-mono text-[11px] transition-all cursor-pointer ${
                activeTab === "tweak"
                  ? "bg-cyan-500/15 text-cyan-300 border border-cyan-500/40"
                  : "text-zinc-400 hover:text-white"
              }`}
            >
              <Wrench className="h-3.5 w-3.5" />
              Tweak
            </button>
            <button
              onClick={() => setActiveTab("viva")}
              className={`flex items-center justify-center gap-1 rounded-xl py-2 font-mono text-[11px] transition-all cursor-pointer ${
                activeTab === "viva"
                  ? "bg-cyan-500/15 text-cyan-300 border border-cyan-500/40"
                  : "text-zinc-400 hover:text-white"
              }`}
            >
              <GraduationCap className="h-3.5 w-3.5" />
              Viva
            </button>
            <button
              onClick={() => setActiveTab("images")}
              className={`flex items-center justify-center gap-1 rounded-xl py-2 font-mono text-[11px] transition-all cursor-pointer ${
                activeTab === "images"
                  ? "bg-amber-500/15 text-amber-300 border border-amber-500/40"
                  : "text-zinc-400 hover:text-white"
              }`}
            >
              <ImageIcon className="h-3.5 w-3.5" />
              Imgs
            </button>
            <button
              onClick={() => setActiveTab("chat")}
              className={`flex items-center justify-center gap-1 rounded-xl py-2 font-mono text-[11px] transition-all cursor-pointer ${
                activeTab === "chat"
                  ? "bg-emerald-500/15 text-emerald-300 border border-emerald-500/40"
                  : "text-zinc-400 hover:text-white"
              }`}
            >
              <MessageSquare className="h-3.5 w-3.5" />
              AI
            </button>
          </div>

          {activeTab !== "chat" ? (
            <div className="p-5 space-y-4 overflow-y-auto max-h-[75vh]">
              {activeTab === "hood" && (
                <>
                  <p className="font-mono text-xs text-zinc-400">
                    Click any block below to highlight those exact lines in the code.
                  </p>
                  {project.breakdowns.map((block) => {
                    const isActive =
                      highlightedLines?.[0] === block.lines[0] &&
                      highlightedLines?.[1] === block.lines[1];

                    return (
                      <button
                        key={block.id}
                        onClick={() => {
                          setLeftView("code");
                          setHighlightedLines(block.lines);
                        }}
                        className={`w-full text-left rounded-xl border p-4 transition-all cursor-pointer ${
                          isActive
                            ? "border-cyan-500/50 bg-cyan-500/10"
                            : "border-white/10 bg-white/[0.02] hover:border-white/20"
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <h3 className="font-display text-sm font-semibold text-white">
                            {block.title}
                          </h3>
                          <span className="font-mono text-[11px] text-cyan-400">
                            Lines {block.lines[0]}–{block.lines[1]}
                          </span>
                        </div>
                        <p className="mt-2 text-xs text-zinc-300 leading-relaxed">
                          {block.explanation}
                        </p>
                        <div className="mt-3 flex items-start gap-2 rounded-lg bg-black/40 p-2.5 text-[11px] text-amber-300/90">
                          <AlertTriangle className="h-3.5 w-3.5 shrink-0 mt-0.5" />
                          <span>
                            <strong>If deleted:</strong> {block.ifDeleted}
                          </span>
                        </div>
                      </button>
                    );
                  })}
                </>
              )}

              {activeTab === "tweak" && (
                <div className="space-y-4">
                  <p className="font-mono text-xs text-zinc-400">
                    Edit these exact lines (or ask the AI tab to edit them for you):
                  </p>
                  {project.tweaks.map((tweak, i) => (
                    <div
                      key={i}
                      onClick={() => {
                        setLeftView("code");
                        setHighlightedLines([tweak.line, tweak.line]);
                      }}
                      className="rounded-xl border border-white/10 bg-white/[0.02] p-4 hover:border-cyan-500/40 transition-colors cursor-pointer"
                    >
                      <div className="flex items-center justify-between">
                        <h3 className="font-display text-sm font-semibold text-white">
                          {tweak.title}
                        </h3>
                        <span className="font-mono text-[11px] text-cyan-400">
                          Line {tweak.line}
                        </span>
                      </div>
                      <p className="mt-1.5 text-xs text-zinc-300 leading-relaxed">
                        {tweak.instruction}
                      </p>
                      <pre className="mt-3 overflow-x-auto rounded-lg bg-black/60 p-2.5 font-mono text-[11px] text-emerald-300">
                        {tweak.example}
                      </pre>
                    </div>
                  ))}
                </div>
              )}

              {activeTab === "viva" && (
                <div className="space-y-6">
                  <div className="space-y-3">
                    <h3 className="font-mono text-xs uppercase tracking-wider text-cyan-400">
                      Examiner Trap Questions ({project.vivaQuestions.length})
                    </h3>
                    {project.vivaQuestions.map((vq, i) => (
                      <div
                        key={i}
                        className="rounded-xl border border-white/10 bg-white/[0.02] p-4"
                      >
                        <p className="font-display text-sm font-semibold text-white">
                          Q{i + 1}. {vq.question}
                        </p>
                        <p className="mt-2 text-xs text-zinc-300 leading-relaxed">
                          {vq.answer}
                        </p>
                      </div>
                    ))}
                  </div>

                  <div className="space-y-2 border-t border-white/10 pt-4">
                    <h3 className="font-mono text-xs uppercase tracking-wider text-emerald-400">
                      Presentation Blueprint ({project.slides.length} Slides)
                    </h3>
                    <ul className="space-y-2 text-xs text-zinc-300 leading-relaxed">
                      {project.slides.map((slide, i) => (
                        <li
                          key={i}
                          className="rounded-lg bg-white/[0.02] px-3 py-2.5 border border-white/5"
                        >
                          {slide}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              )}

              {activeTab === "images" && (
                <div className="space-y-4">
                  <p className="font-mono text-xs text-zinc-400">
                    Keep the default photos or replace any image below by uploading your own file or pasting an image URL.
                  </p>

                  {detectedImages.length === 0 ? (
                    <div className="rounded-xl border border-white/10 bg-white/[0.02] p-6 text-center font-mono text-xs text-zinc-400">
                      No {"<img>"} tags detected in {project.filename}. Switch to index.html if you are in a multi-file project.
                    </div>
                  ) : (
                    detectedImages.map((img) => (
                      <div
                        key={img.index}
                        className="rounded-xl border border-white/10 bg-white/[0.02] p-3.5 space-y-3"
                      >
                        <div className="flex items-center gap-3">
                          <img
                            src={img.src}
                            alt={img.alt}
                            className="h-14 w-20 rounded-lg object-cover border border-white/10 bg-black/50 shrink-0"
                          />
                          <div className="min-w-0 flex-1">
                            <p className="font-display text-xs font-semibold text-white truncate">
                              {img.alt}
                            </p>
                            <p className="font-mono text-[10px] text-zinc-500 truncate">
                              Image #{img.index + 1}
                            </p>
                          </div>
                          <label className="inline-flex items-center gap-1 rounded-lg border border-amber-500/40 bg-amber-500/10 px-2.5 py-1.5 font-mono text-[11px] text-amber-300 hover:bg-amber-500/20 cursor-pointer shrink-0">
                            <Upload className="h-3 w-3" />
                            Upload
                            <input
                              type="file"
                              accept="image/*"
                              className="hidden"
                              onChange={(e) =>
                                handleFileUpload(img.index, e.target.files?.[0])
                              }
                            />
                          </label>
                        </div>

                        <div className="flex gap-2">
                          <input
                            type="text"
                            value={urlDrafts[img.index] ?? ""}
                            onChange={(e) =>
                              setUrlDrafts((prev) => ({
                                ...prev,
                                [img.index]: e.target.value,
                              }))
                            }
                            placeholder="Or paste any image URL..."
                            className="flex-1 rounded-lg border border-white/10 bg-black/50 px-2.5 py-1.5 font-mono text-[11px] text-white placeholder:text-zinc-500 focus:border-cyan-500/50 focus:outline-none"
                          />
                          <button
                            type="button"
                            onClick={() => {
                              const nextUrl = urlDrafts[img.index];
                              if (nextUrl?.trim()) {
                                replaceImageAtIndex(img.index, nextUrl);
                                setUrlDrafts((prev) => ({ ...prev, [img.index]: "" }));
                              }
                            }}
                            className="rounded-lg bg-cyan-400 px-3 py-1.5 font-mono text-[11px] font-bold text-black hover:bg-cyan-300 cursor-pointer"
                          >
                            Apply
                          </button>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              )}
            </div>
          ) : (
            <div className="flex flex-col h-[75vh]">
              <div className="flex items-center justify-between border-b border-white/10 bg-white/[0.02] px-4 py-2">
                <span className="font-mono text-[11px] text-zinc-400">
                  Want to swap website photos yourself?
                </span>
                <button
                  type="button"
                  onClick={() => setActiveTab("images")}
                  className="inline-flex items-center gap-1 rounded-lg border border-amber-500/40 bg-amber-500/10 px-2.5 py-1 font-mono text-[11px] text-amber-300 hover:bg-amber-500/20 cursor-pointer"
                >
                  <ImageIcon className="h-3 w-3" />
                  Replace Images ({detectedImages.length})
                </button>
              </div>

              <div className="flex-1 overflow-y-auto p-4 space-y-3">
                {messages.map((msg, i) => (
                  <div
                    key={i}
                    className={`rounded-xl p-3.5 text-xs leading-relaxed whitespace-pre-wrap ${
                      msg.role === "user"
                        ? "ml-6 bg-cyan-500/15 border border-cyan-500/30 text-cyan-100"
                        : "mr-4 bg-white/[0.04] border border-white/10 text-zinc-200"
                    }`}
                  >
                    <p className="mb-1 font-mono text-[10px] uppercase tracking-wider text-zinc-400">
                      {msg.role === "user" ? "You" : "Underhood Mentor"}
                    </p>
                    {msg.text}
                  </div>
                ))}
                {chatLoading && (
                  <div className="mr-4 flex items-center gap-2 rounded-xl border border-white/10 bg-white/[0.03] p-3 font-mono text-xs text-zinc-400">
                    <Loader2 className="h-3.5 w-3.5 animate-spin text-cyan-400" />
                    Updating code & checking preview...
                  </div>
                )}
              </div>

              <form
                onSubmit={handleSendChat}
                className="border-t border-white/10 bg-black/40 p-3 flex gap-2"
              >
                <input
                  type="text"
                  value={chatInput}
                  onChange={(e) => setChatInput(e.target.value)}
                  placeholder="Ask to edit colors, add a section, or fix a bug..."
                  className="flex-1 rounded-xl border border-white/10 bg-white/[0.04] px-3 py-2 text-xs text-white placeholder:text-zinc-500 focus:border-cyan-500/50 focus:outline-none"
                />
                <button
                  type="submit"
                  disabled={chatLoading || !chatInput.trim()}
                  className="inline-flex items-center justify-center rounded-xl bg-cyan-400 px-3.5 py-2 text-black hover:bg-cyan-300 disabled:opacity-50 cursor-pointer"
                >
                  <Send className="h-4 w-4" />
                </button>
              </form>
            </div>
          )}
        </section>
      </main>
    </div>
  );
}