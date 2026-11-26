import { NextResponse } from "next/server";
import { GoogleGenAI } from "@google/genai";

const MODELS = ["gemini-3.5-flash-lite", "gemini-3.6-flash", "gemini-3.8-flash"];

function applyPatches(originalCode: string, rawResponse: string): {
  reply: string;
  updatedCode: string | null;
} {
  let code = originalCode;
  let didUpdate = false;

  // 1. Check for targeted <<<REPLACE>>> ... <<<WITH>>> ... <<<END>>> blocks
  const patchRegex = /<<<REPLACE>>>\r?\n([\s\S]*?)\r?\n<<<WITH>>>\r?\n([\s\S]*?)\r?\n<<<END>>>/g;
  let match: RegExpExecArray | null;

  while ((match = patchRegex.exec(rawResponse)) !== null) {
    const searchBlock = match[1];
    const replaceBlock = match[2];
    if (searchBlock && code.includes(searchBlock)) {
      code = code.replace(searchBlock, replaceBlock);
      didUpdate = true;
    }
  }

  // 2. Fallback: check for <<<FULL_CODE>>> ... <<<END>>>
  if (!didUpdate) {
    const fullMatch = rawResponse.match(/<<<FULL_CODE>>>\r?\n([\s\S]*?)\r?\n<<<END>>>/);
    if (fullMatch && fullMatch[1].trim()) {
      code = fullMatch[1].trim();
      didUpdate = true;
    }
  }

  // Strip patch blocks from the visible chat reply
  const cleanReply = rawResponse
    .replace(patchRegex, "")
    .replace(/<<<FULL_CODE>>>\r?\n[\s\S]*?\r?\n<<<END>>>/g, "")
    .trim();

  return {
    reply: cleanReply || (didUpdate ? "Updated your code and Live Preview!" : "Done!"),
    updatedCode: didUpdate ? code : null,
  };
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

    const { code, filename, title, stack, messages } = await req.json();

    if (!messages || !Array.isArray(messages) || messages.length === 0) {
      return NextResponse.json(
        { error: "Message is required." },
        { status: 400 }
      );
    }

    const ai = new GoogleGenAI({ apiKey });

    const conversationHistory = messages
      .slice(-6)
      .map((m: { role: string; text: string }) =>
        `${m.role === "user" ? "Student" : "Underhood Mentor"}: ${m.text}`
      )
      .join("\n\n");

    const prompt = `
You are Underhood Mentor, a sharp senior developer helping a student understand, debug, and live-edit their project.

Project: ${title}
Stack: ${stack || "Web"}
Active File: ${filename}

Current Code of ${filename}:
\`\`\`
${code}
\`\`\`

Conversation:
${conversationHistory}

INSTRUCTIONS:
1. Reply briefly in plain, friendly English.
2. If the student asks to CHANGE, ADD, REMOVE, STYLE, or FIX anything in the code, output one or more exact search-and-replace blocks at the end of your reply using this EXACT format:

<<<REPLACE>>>
exact existing lines from ${filename}
<<<WITH>>>
your updated lines
<<<END>>>

3. Make sure the lines inside <<<REPLACE>>> match the current code character-for-character so the patch applies cleanly.
4. If the student asks for real location or product images, use fast LoremFlickr URLs with 1–2 specific keywords and unique lock numbers (e.g., https://loremflickr.com/800/600/kyoto,temple?lock=1) with clean alt text. Never use pollinations.ai or picsum.photos.
5. If Stack is "HTML & CSS Only", NEVER add JavaScript or <script> tags.
6. If the student is only asking a question, just answer normally without any <<<REPLACE>>> blocks.
`;

    let rawText: string | undefined;
    let lastError: unknown;

    for (const model of MODELS) {
      try {
        const response = await ai.models.generateContent({
          model,
          contents: prompt,
          config: {
            temperature: 0.4,
            maxOutputTokens: 8192,
          },
        });
        if (response.text) {
          rawText = response.text;
          break;
        }
      } catch (err) {
        lastError = err;
        console.warn(`Chat model ${model} busy, trying next...`);
      }
    }

    if (!rawText) {
      const msg =
        lastError instanceof Error
          ? lastError.message
          : "Mentor is briefly busy. Please send your message again.";
      return NextResponse.json({ error: msg }, { status: 503 });
    }

    const { reply, updatedCode } = applyPatches(code, rawText);
    return NextResponse.json({ reply, updatedCode });
  } catch (err) {
    console.error("Underhood chat error:", err);
    return NextResponse.json(
      {
        error:
          err instanceof Error
            ? err.message
            : "Failed to get a response from the Mentor.",
      },
      { status: 500 }
    );
  }
}