import { NextResponse } from "next/server";
import { GoogleGenAI } from "@google/genai";

const MODELS = ["gemini-3.5-flash-lite", "gemini-3.6-flash", "gemini-3.8-flash"];

async function fetchRealPhotos(query: string): Promise<string[]> {
  // Keep search focused on the first 3 meaningful words
  const cleanQuery = query
    .replace(/[^a-zA-Z0-9\s]/g, " ")
    .split(/\s+/)
    .filter((w) => w.length > 2)
    .slice(0, 3)
    .join(" ") || "modern design";

  // 1. Primary: Openverse API (free, no API key required, fast thumbnails)
  try {
    const res = await fetch(
      `https://api.openverse.org/v1/images/?q=${encodeURIComponent(
        cleanQuery
      )}&page_size=8`,
      { headers: { "User-Agent": "UnderhoodApp/1.0" } }
    );
    if (res.ok) {
      const data = await res.json();
      const urls = (data.results || [])
        .map((item: { thumbnail?: string; url?: string }) => item.thumbnail || item.url)
        .filter((u: unknown): u is string => typeof u === "string" && u.startsWith("https://"));
      if (urls.length > 0) return urls;
    }
  } catch {
    console.warn("Openverse fetch failed, trying Wikimedia...");
  }

  // 2. Fallback: Wikimedia Commons API (free, no API key required)
  try {
    const wikiRes = await fetch(
      `https://commons.wikimedia.org/w/api.php?action=query&generator=search&gsrsearch=${encodeURIComponent(
        cleanQuery
      )}&gsrnamespace=6&gsrlimit=8&prop=imageinfo&iiprop=url&iiurlwidth=800&format=json&origin=*`
    );
    if (wikiRes.ok) {
      const wikiData = await wikiRes.json();
      const pages = wikiData?.query?.pages || {};
      const urls = Object.values(pages)
        .map((p: unknown) => {
          const page = p as { imageinfo?: Array<{ thumburl?: string; url?: string }> };
          return page.imageinfo?.[0]?.thumburl || page.imageinfo?.[0]?.url;
        })
        .filter(
          (u: unknown): u is string =>
            typeof u === "string" && /\.(jpg|jpeg|png|webp)$/i.test(u)
        );
      if (urls.length > 0) return urls;
    }
  } catch {
    console.warn("Wikimedia fetch failed, falling back to clean placeholders.");
  }

  return [];
}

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
      stack,
      visualStyle,
      projectStructure,
      filePath,
      fileDescription,
      allFiles,
    } = await req.json();

    const ai = new GoogleGenAI({ apiKey });

    const isSingleFile = projectStructure === "Single File";
    const hasJS = /javascript|typescript|react|next|vue|svelte|node|angular/i.test(stack);
    const usesTailwind = /tailwind/i.test(stack);
    const usesBootstrap = /bootstrap/i.test(stack);

    const fileListText = allFiles
      .map((f: { path: string; description: string }) => `- ${f.path}: ${f.description}`)
      .join("\n");

    const needsImages = /\.(html|tsx|jsx)$/i.test(filePath);
    const realPhotos = needsImages ? await fetchRealPhotos(topic) : [];

    const imageInstruction =
      realPhotos.length > 0
        ? `VERIFIED REAL PHOTOS (CRITICAL): Use ONLY these exact verified image URLs for your <img> tags (cycle through them for the hero and product/feature cards—DO NOT invent other URLs):\n${realPhotos
            .map((url, i) => `   ${i + 1}. ${url}`)
            .join("\n")}\n   Always include object-fit: cover and descriptive alt text.`
        : `IMAGES: Use clean, reliable placeholder images from https://placehold.co/800x600/18181b/f4f4f5?text=Item+Name (replace Item+Name with the product/section name) with object-fit: cover so no image ever breaks.`;

    const cssFrameworkNote = usesTailwind
      ? `Include Tailwind CSS via CDN (<script src="https://cdn.tailwindcss.com"></script>) in index.html if it's an HTML project.`
      : usesBootstrap
      ? `Include Bootstrap 5 CSS via CDN in index.html.`
      : `Write clean, modern custom CSS.`;

    const structureRule = isSingleFile
      ? `SINGLE-FILE MODE: Put ALL CSS inside a <style> tag in this file (do NOT link external styles.css or script.js).`
      : `MULTI-FILE MODE: Make sure class names, IDs, and links (<link rel="stylesheet" href="styles.css">) match the other files.`;

    const prompt = `
You are Underhood, a senior designer & frontend engineer writing complete, authentic, lag-free code for a real website.

Project: ${topic} (${websiteType})
Selected Technologies: ${stack}
Visual Style: ${visualStyle}

All files in this project:
${fileListText}

Write the FULL, COMPLETE, UNCUT code for ONLY this file: ${filePath}
Purpose: ${fileDescription}

STRICT QUALITY RULES:
1. BANNED AI CLICHÉS: Never use purple-blue gradients, never write robotic slogans like "Elevate your experience", "Unleash the power", or fake "John Doe" reviews. Write crisp, realistic human copy.
2. ${imageInstruction}
3. TECH & INTERACTIVITY:
   - ${cssFrameworkNote}
   - ${
     !hasJS
       ? `NO JAVASCRIPT ALLOWED (no <script> tags, no onclick attributes). Make every button clickable using anchor links (#catalog, #contact), pure CSS :target modals, checkbox toggles, and <details>/<summary>.`
       : `Wire up every button, filter, modal, and cart/form interaction cleanly.`
   }
4. ${structureRule}
5. Return ONLY raw code for ${filePath}. No markdown backticks, no JSON wrapper, no placeholders.
`;

    let codeText: string | undefined;

    for (const model of MODELS) {
      try {
        const response = await ai.models.generateContent({
          model,
          contents: prompt,
          config: {
            temperature: 0.75,
            maxOutputTokens: 8192,
          },
        });
        if (response.text) {
          codeText = response.text;
          break;
        }
      } catch {
        console.warn(`File gen model ${model} busy, trying next...`);
      }
    }

    if (!codeText) {
      return NextResponse.json(
        { error: "Model busy. Click the file again to generate." },
        { status: 503 }
      );
    }

    const cleanedCode = codeText
      .replace(/^```[a-z]*\s*/i, "")
      .replace(/\s*```$/i, "")
      .trim();

    return NextResponse.json({ code: cleanedCode });
  } catch (err) {
    console.error("File generate error:", err);
    return NextResponse.json(
      { error: "Failed to generate file code." },
      { status: 500 }
    );
  }
}