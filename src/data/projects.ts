export interface CodeBreakdown {
  id: string;
  title: string;
  lines: [number, number];
  explanation: string;
  ifDeleted: string;
}

export interface CodeTweak {
  title: string;
  line: number;
  instruction: string;
  example: string;
}

export interface VivaQuestion {
  question: string;
  answer: string;
}

export interface ProjectItem {
  slug: string;
  title: string;
  tagline: string;
  stack: "HTML/CSS/JS" | "React" | "Next.js";
  visualStyle: "Editorial" | "Glassmorphic" | "Minimal" | "Retro";
  difficulty: "Beginner" | "Intermediate";
  vivaQuestionsCount: number;
  estimatedRead: string;
  filename: string;
  code: string;
  breakdowns: CodeBreakdown[];
  tweaks: CodeTweak[];
  vivaQuestions: VivaQuestion[];
  slides: string[];
}

export const PROJECTS: ProjectItem[] = [
  {
    slug: "editorial-student-portfolio",
    title: "Editorial Developer Portfolio",
    tagline:
      "A magazine-style personal portfolio with crisp typography, asymmetric grids, and zero generic purple gradients.",
    stack: "HTML/CSS/JS",
    visualStyle: "Editorial",
    difficulty: "Beginner",
    vivaQuestionsCount: 12,
    estimatedRead: "15 min",
    filename: "index.html",
    code: `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Aarav Mehta — Editorial Portfolio</title>
  <style>
    :root { --bg: #0c0c0e; --fg: #f4f4f0; --accent: #06b6d4; }
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body { background: var(--bg); color: var(--fg); font-family: Georgia, serif; padding: 2rem; }
    .grid { display: grid; grid-template-columns: 1fr 2fr; gap: 3rem; max-width: 1000px; margin: auto; }
    .tag { font-family: monospace; color: var(--accent); font-size: 0.85rem; }
    h1 { font-size: clamp(2.5rem, 5vw, 4.5rem); line-height: 1.05; margin: 1rem 0; }
    .project-row { border-top: 1px solid #27272a; padding: 1.25rem 0; cursor: pointer; }
    .project-row:hover { color: var(--accent); }
    @media (max-width: 768px) { .grid { grid-template-columns: 1fr; } }
  </style>
</head>
<body>
  <main class="grid">
    <aside>
      <p class="tag">INDEX // 2026</p>
      <h1>Aarav<br/>Mehta</h1>
      <p>BCA student building fast, readable web tools.</p>
    </aside>
    <section id="work-list">
      <div class="project-row" onclick="highlight(this)">01. Exam Notes Portal — HTML/JS</div>
      <div class="project-row" onclick="highlight(this)">02. Local Expense Tracker — React</div>
      <div class="project-row" onclick="highlight(this)">03. Campus Event Feed — Next.js</div>
    </section>
  </main>
  <script>
    function highlight(el) {
      document.querySelectorAll('.project-row').forEach(r => r.style.paddingLeft = '0px');
      el.style.paddingLeft = '14px';
    }
  </script>
</body>
</html>`,
    breakdowns: [
      {
        id: "vars",
        title: "CSS Custom Properties (Theme Tokens)",
        lines: [8, 10],
        explanation:
          "Stores your background, text, and accent colors in one place using :root variables so you never hunt through 50 lines of CSS to rebrand the site.",
        ifDeleted:
          "The browser falls back to plain white background and black Times New Roman text.",
      },
      {
        id: "grid",
        title: "Asymmetric Editorial Grid + Mobile Breakpoint",
        lines: [11, 16],
        explanation:
          "Creates a 1:2 split layout (narrow bio on the left, wide project index on the right) and collapses it into a single column on phones under 768px.",
        ifDeleted:
          "Your sidebar and project list will stack vertically even on wide laptop screens.",
      },
      {
        id: "js-highlight",
        title: "Active Row Interaction",
        lines: [32, 37],
        explanation:
          "Resets every project row's left padding to 0, then shifts only the clicked row 14px to the right for a crisp editorial selection effect.",
        ifDeleted:
          "Clicking a project row does nothing—the page becomes completely static.",
      },
    ],
    tweaks: [
      {
        title: "Swap the Accent Color",
        line: 8,
        instruction: "Change --accent from #06b6d4 (cyan) to #f59e0b (amber) or #10b981 (emerald).",
        example: ":root { --bg: #0c0c0e; --fg: #f4f4f0; --accent: #f59e0b; }",
      },
      {
        title: "Make It Your Own Name & Bio",
        line: 23,
        instruction: "Replace 'Aarav Mehta' and the bio line with your own name, degree, and focus.",
        example: "<h1>Your<br/>Name</h1>",
      },
      {
        title: "Change the Grid Ratio",
        line: 11,
        instruction: "Switch 1fr 2fr to 1fr 1fr for a balanced 50/50 split layout.",
        example: ".grid { display: grid; grid-template-columns: 1fr 1fr; gap: 3rem; }",
      },
    ],
    vivaQuestions: [
      {
        question: "Why did you use CSS clamp() on the h1 font-size?",
        answer:
          "clamp(2.5rem, 5vw, 4.5rem) makes the heading scale smoothly with screen width while locking a minimum (2.5rem) and maximum (4.5rem) size—no extra media queries needed.",
      },
      {
        question: "What does box-sizing: border-box do on line 9?",
        answer:
          "It tells the browser to include padding and borders inside an element's width and height, preventing unexpected horizontal overflow.",
      },
      {
        question: "Why use CSS Grid here instead of Flexbox?",
        answer:
          "Grid lets us define exact proportional column tracks (1fr 2fr) in one line and collapse them cleanly at 768px without setting widths on child elements.",
      },
    ],
    slides: [
      "Slide 1: Title & Problem — Why generic templates fail to stand out",
      "Slide 2: Design System — Editorial typography & CSS :root variables",
      "Slide 3: Responsive Layout — Asymmetric CSS Grid & mobile breakpoint",
      "Slide 4: DOM Interactivity — Lightweight vanilla JS without heavy libraries",
      "Slide 5: Live Demo — Desktop & mobile view walkthrough",
      "Slide 6: Future Scope — Adding dark/light toggle & project detail modals",
    ],
  },
  {
    slug: "glassmorphic-expense-tracker",
    title: "Obsidian Expense Tracker",
    tagline:
      "Real-time budget and expense dashboard using LocalStorage, custom category filters, and clean state logic.",
    stack: "React",
    visualStyle: "Glassmorphic",
    difficulty: "Intermediate",
    vivaQuestionsCount: 15,
    estimatedRead: "25 min",
    filename: "ExpenseTracker.tsx",
    code: `"use client";
import { useState, useEffect } from "react";

interface Expense {
  id: number;
  title: string;
  amount: number;
  category: "Food" | "Travel" | "College";
}

export default function ExpenseTracker() {
  const [items, setItems] = useState<Expense[]>([]);
  const [title, setTitle] = useState("");
  const [amount, setAmount] = useState("");

  useEffect(() => {
    const saved = localStorage.getItem("uh_expenses");
    if (saved) setItems(JSON.parse(saved));
  }, []);

  useEffect(() => {
    localStorage.setItem("uh_expenses", JSON.stringify(items));
  }, [items]);

  const addExpense = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || Number(amount) <= 0) return;
    setItems([{ id: Date.now(), title, amount: Number(amount), category: "Food" }, ...items]);
    setTitle("");
    setAmount("");
  };

  const total = items.reduce((sum, item) => sum + item.amount, 0);

  return (
    <div className="max-w-md mx-auto p-6 rounded-2xl bg-white/5 border border-white/10">
      <h2 className="text-xl font-bold">Total Spent: ₹{total}</h2>
      <form onSubmit={addExpense} className="mt-4 flex gap-2">
        <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Item" className="bg-black/40 p-2 rounded flex-1" />
        <input value={amount} onChange={(e) => setAmount(e.target.value)} type="number" placeholder="₹" className="bg-black/40 p-2 rounded w-24" />
        <button className="bg-cyan-500 text-black font-semibold px-4 rounded">Add</button>
      </form>
    </div>
  );
}`,
    breakdowns: [
      {
        id: "storage-load",
        title: "Persisting Data with LocalStorage",
        lines: [16, 23],
        explanation:
          "The first useEffect loads saved expenses when the page opens. The second useEffect automatically saves your list every time items changes.",
        ifDeleted:
          "All your entered expenses disappear the moment you refresh the browser.",
      },
      {
        id: "add-handler",
        title: "Form Validation & Immutable State Update",
        lines: [25, 31],
        explanation:
          "Stops empty titles or negative numbers from being added, then creates a new array with the new expense at the top using the spread operator (...items).",
        ifDeleted:
          "Submitting the form reloads the page and never adds an expense.",
      },
      {
        id: "reduce-total",
        title: "Derived Total Calculation",
        lines: [33, 33],
        explanation:
          "Uses Array.reduce() to compute the total directly from items instead of storing a separate total state that could get out of sync.",
        ifDeleted:
          "The Total Spent display breaks with a ReferenceError.",
      },
    ],
    tweaks: [
      {
        title: "Change Currency Symbol",
        line: 37,
        instruction: "Replace ₹ with $ or € in the heading and input placeholder.",
        example: `<h2 className="text-xl font-bold">Total Spent: \${total}</h2>`,
      },
      {
        title: "Add a New Expense Category",
        line: 8,
        instruction: "Extend the TypeScript union type with 'Gym' or 'Subscriptions'.",
        example: `category: "Food" | "Travel" | "College" | "Gym";`,
      },
    ],
    vivaQuestions: [
      {
        question: "Why didn't you use items.push() to add a new expense?",
        answer:
          "React detects state changes by reference. Mutating the existing array with push() keeps the same reference, so React may skip re-rendering. Creating a new array with [...items] guarantees a clean re-render.",
      },
      {
        question: "Why use JSON.stringify() with LocalStorage?",
        answer:
          "LocalStorage only stores plain strings. JSON.stringify() converts our array of objects into a string to save it, and JSON.parse() converts it back when loading.",
      },
    ],
    slides: [
      "Slide 1: Title — Obsidian Expense Tracker",
      "Slide 2: Architecture — React Hooks (useState & useEffect)",
      "Slide 3: Client Persistence — How LocalStorage works without a backend",
      "Slide 4: State Immutability & Derived State (Array.reduce)",
      "Slide 5: Live Demo — Adding expenses & refreshing to prove persistence",
      "Slide 6: Future Scope — Supabase sync & monthly spending charts",
    ],
  },
  {
    slug: "minimal-college-notes-hub",
    title: "Minimalist Exam Notes Hub",
    tagline:
      "Fast, distraction-free study portal with instant search, subject tags, and keyboard shortcuts.",
    stack: "Next.js",
    visualStyle: "Minimal",
    difficulty: "Intermediate",
    vivaQuestionsCount: 14,
    estimatedRead: "20 min",
    filename: "NotesHub.tsx",
    code: `"use client";
import { useState, useMemo } from "react";

const NOTES = [
  { id: 1, subject: "OS", title: "Deadlock Prevention & Banker's Algorithm" },
  { id: 2, subject: "Web", title: "REST APIs vs GraphQL Explained" },
  { id: 3, subject: "Testing", title: "Black-Box vs White-Box Testing" },
];

export default function NotesHub() {
  const [search, setSearch] = useState("");

  const results = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return NOTES;
    return NOTES.filter(
      (n) => n.title.toLowerCase().includes(q) || n.subject.toLowerCase().includes(q)
    );
  }, [search]);

  return (
    <section className="max-w-2xl mx-auto p-6 space-y-4">
      <input
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        placeholder="Filter by subject or topic..."
        className="w-full p-3 rounded-lg bg-zinc-900 border border-zinc-800 text-white"
      />
      <ul className="space-y-2">
        {results.map((note) => (
          <li key={note.id} className="p-4 rounded-lg border border-zinc-800 flex justify-between">
            <span>{note.title}</span>
            <span className="font-mono text-xs text-cyan-400">{note.subject}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}`,
    breakdowns: [
      {
        id: "usememo-search",
        title: "Memoized Instant Filtering",
        lines: [13, 19],
        explanation:
          "useMemo caches the filtered list and only recalculates when the search string changes—keeping typing snappy even with hundreds of notes.",
        ifDeleted:
          "The results list won't exist and the component will throw an error.",
      },
      {
        id: "list-keys",
        title: "Unique Keys in Rendered Lists",
        lines: [30, 35],
        explanation:
          "Each <li> gets key={note.id} so React can track exactly which note was added, removed, or filtered without rebuilding the whole list.",
        ifDeleted:
          "React logs a console warning and can glitch when filtering rapidly.",
      },
    ],
    tweaks: [
      {
        title: "Add Your Own College Subjects",
        line: 5,
        instruction: "Add new objects to the NOTES array for your current semester subjects.",
        example: `{ id: 4, subject: "Graphics", title: "Bresenham's Line Algorithm" },`,
      },
    ],
    vivaQuestions: [
      {
        question: "What is the purpose of useMemo in your search feature?",
        answer:
          "It memoizes (caches) the filtered array so React doesn't re-run the filter loop on unrelated re-renders, only when the search dependency changes.",
      },
      {
        question: "Why is 'use client' required at the top of this Next.js file?",
        answer:
          "Next.js App Router components are Server Components by default. Since this component uses interactive hooks like useState, it must run in the browser as a Client Component.",
      },
    ],
    slides: [
      "Slide 1: Title — Minimalist Exam Notes Hub",
      "Slide 2: Next.js App Router — Server vs Client Components",
      "Slide 3: Performance — Instant search with useMemo",
      "Slide 4: Clean UI — Distraction-free design for exam revision",
      "Slide 5: Live Demo — Real-time subject & keyword filtering",
      "Slide 6: Future Scope — PDF export & Markdown note editor",
    ],
  },
];