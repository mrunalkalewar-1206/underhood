import { NextResponse } from "next/server";
import { GoogleGenAI } from "@google/genai";

const MODELS = ["gemini-3.5-flash-lite", "gemini-3.6-flash", "gemini-3.8-flash"];

export async function POST(req: Request) {
  try {
    const apiKey = process.env.GEMINI_API_KEY?.trim();
    if (!apiKey) {
      return NextResponse.json(
        { error: "GEMINI_API_KEY is missing in .env.local" },
        { status: 500 }
      );
    }

    const {
      topic,
      websiteType,
      selectedTech,
      visualStyle,
      difficulty,
      os,
      nodeVersion,
      projectStructure,
    } = await req.json();

    if (!topic || !topic.trim()) {
      return NextResponse.json(
        { error: "Please describe your project topic." },
        { status: 400 }
      );
    }

    const techList: string[] =
      Array.isArray(selectedTech) && selectedTech.length > 0
        ? selectedTech
        : ["HTML5", "Vanilla CSS"];

    const stackSummary = techList.join(" + ");
    const hasJS = techList.some((t) =>
      /javascript|typescript|react|next|vue|svelte|node|angular/i.test(t)
    );
    const usesTailwind = techList.some((t) => /tailwind/i.test(t));
    const isSingleFile = projectStructure === "Single File";

    let fileRule = "";
    if (isSingleFile) {
      fileRule = `CRITICAL: SINGLE-FILE MODE. List EXACTLY 1 file (e.g., "index.html" for web, or "src/app/page.tsx" for Next.js/React). ${
        !hasJS ? "NO JavaScript allowed." : ""
      }`;
    } else if (!hasJS) {
      fileRule = `CRITICAL: User did NOT select JavaScript. List EXACTLY 2 files: "index.html" and "styles.css". DO NOT include script.js.`;
    } else if (techList.some((t) => /next|react/i.test(t))) {
      fileRule = `List 3–4 clean modular files for ${stackSummary}.`;
    } else {
      fileRule = `List 3 clean files: "index.html", "${
        usesTailwind ? "styles.css (custom tweaks)" : "styles.css"
      }", and "script.js".`;
    }

    const ai = new GoogleGenAI({ apiKey });

    const prompt = `
You are Underhood, a sharp senior developer designing a clean, non-generic student web project blueprint.
Details:
- Website Type: ${websiteType}
- Topic: ${topic}
- Project Structure: ${isSingleFile ? "Single File" : "Multi-File"}
- Selected Technologies: ${stackSummary}
- Visual Style: ${visualStyle} (ZERO cliché purple/blue AI gradients, ZERO generic AI buzzwords)
- Difficulty: ${difficulty}
- Student OS: ${os}
- Node/NPM Environment: ${nodeVersion}

${fileRule}

DO NOT write the full file code here. Return ONLY valid JSON:
{
  "slug": "custom-project",
  "title": "Short Project Title",
  "tagline": "One-sentence honest description of what this builds.",
  "stack": "${stackSummary}",
  "visualStyle": "${visualStyle}",
  "difficulty": "${difficulty}",
  "vivaQuestionsCount": 10,
  "estimatedRead": "25 min",
  "folderStructure": "ASCII folder tree string using \\n matching ONLY the files listed below",
  "setupCommands": [
    { "step": "Step title", "command": "Exact copy-paste command for ${os} and ${nodeVersion}" }
  ],
  "files": [
    { "path": "index.html", "description": "Main HTML structure" }
  ],
  "breakdowns": [
    {
      "id": "b1",
      "title": "Architecture Block",
      "lines": [1, 15],
      "explanation": "Plain-English explanation of how this part works.",
      "ifDeleted": "What breaks if this part is missing."
    }
  ],
  "tweaks": [
    {
      "title": "Customization Idea",
      "line": 10,
      "instruction": "Exact, simple instruction to make this project unique.",
      "example": "Short code example"
    }
  ],
  "vivaQuestions": [
    {
      "question": "Realistic tough examiner question?",
      "answer": "Short, honest, confident answer."
    }
  ],
  "slides": [
    "Slide 1: Title & Problem — ...",
    "Slide 2: ..."
  ]
}

Include 3–5 exact setupCommands, 6 breakdowns, 6 tweaks, 10 vivaQuestions, and 8 slides.
`;

    let rawText: string | undefined;
    let lastError: unknown;

    for (const model of MODELS) {
      try {
        const response = await ai.models.generateContent({
          model,
          contents: prompt,
          config: {
            responseMimeType: "application/json",
            temperature: 0.75,
            maxOutputTokens: 4096,
          },
        });
        if (response.text) {
          rawText = response.text;
          break;
        }
      } catch (err) {
        lastError = err;
        console.warn(`Blueprint model ${model} busy, trying next...`);
      }
    }

    if (!rawText) {
      return NextResponse.json(
        {
          error:
            lastError instanceof Error
              ? lastError.message
              : "Models are temporarily busy. Please try again.",
        },
        { status: 503 }
      );
    }

    const cleaned = rawText
      .replace(/^```json\s*/i, "")
      .replace(/^```\s*/i, "")
      .replace(/\s*```$/i, "")
      .trim();

    const blueprint = JSON.parse(cleaned);
    return NextResponse.json({ blueprint });
  } catch (err) {
    console.error("Blueprint error:", err);
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to generate blueprint." },
      { status: 500 }
    );
  }
}