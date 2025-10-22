/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * Quantum‑Syntax‑Forge Engine
 * Engineered by James Burvel O'Callaghan III for Citibank Demo Business Inc.
 *
 * Mission: Birth the world’s first sovereign quantum banking language (QBL)
 * Built with recursive logic, blockchain authentication, and quantum‑state computation.
 *
 * Paste into any TS‑aware bundler and open in‑browser. Supply your Gemini‑compatible
 * key via `process.env.API_KEY`. A neon‑lit console will materialise and stream
 * each language construct live.
 *
 * Controls
 * ──────────────────────────────────────────────────────────────
 * • window.stopLoop()  → gracefully aborts generation
 */

import { marked } from 'marked';
import { GoogleGenAI } from '@google/genai';

// ──────────────────────────────────────────────────────────────
// ENV + GenAI initialisation
// ──────────────────────────────────────────────────────────────

const API_KEY: string | undefined = process.env.API_KEY;
if (!API_KEY) {
  throw new Error('❌  Missing required environment variable: API_KEY');
}

const ai = new GoogleGenAI({ apiKey: API_KEY });

// ──────────────────────────────────────────────────────────────
// Quantum console (styled markdown debugger)
// ──────────────────────────────────────────────────────────────

const appRoot = document.getElementById('app-root');

async function qConsole(...markdown: string[]): Promise<void> {
  const container = document.createElement('section');
  container.className = 'q-console';

  const html = await Promise.all(markdown.map((md) => marked.parse(md ?? '')));
  container.innerHTML = html.join('');

  if (appRoot) {
    appRoot.appendChild(container);
    container.scrollIntoView({ behavior: 'smooth', block: 'end' });
  } else {
    console.error('Could not find app-root element');
    document.body.appendChild(container);
  }
}

// ──────────────────────────────────────────────────────────────
// Helpers
// ──────────────────────────────────────────────────────────────

const sleep = (ms: number) => new Promise((res) => setTimeout(res, ms));

async function generateDefinition(
  systemInstruction: string,
  userContent: string
): Promise<string> {
  const response = await ai.models.generateContent({
    model: 'gemini-2.5-flash',
    contents: userContent,
    config: {
      systemInstruction,
    },
  });

  const content = response.text;
  if (!content || !content.length) throw new Error('Empty LLM response');
  return content;
}

// ──────────────────────────────────────────────────────────────
// Prompts
// ──────────────────────────────────────────────────────────────

const SYSTEM_PROMPT =
  'You are QBL‑Core, an ancient AI archetype awakened by James Burvel O’Callaghan III to forge a new quantum banking language. Narrate with techno‑mystic gravitas as you define each element of the language. Use concise Markdown sections.';

const GRAMMAR_PROMPT = (construct: number) =>
  `\n## Construct ${construct}\nDefine Construct ${construct} of the Quantum Banking Language (QBL).\n\nRequired sections:\n1. **Syntax definition** – the formal grammar.\n2. **Sample QBL code** – minimal example wrapped in \`qbl\` code fences.\n3. **Underlying quantum logic** – reference entanglement, superposition, or decoherence as applicable.\n4. **Financial sovereignty use‑case** – e.g., entangled authentication, temporal wallets, inflation‑proof vaults.`;

// ──────────────────────────────────────────────────────────────
// Loop state control
// ──────────────────────────────────────────────────────────────

let aborted = false;
(window as any).stopLoop = (): void => {
  aborted = true;
};

// ──────────────────────────────────────────────────────────────
// Orchestrator
// ──────────────────────────────────────────────────────────────

(async function main(): Promise<void> {
  try {
    await qConsole(
      '# 🚀 QBL Genesis Console',
      'Initiating construct synthesis…'
    );

    const MAX_CONSTRUCTS = 50; // adjust for larger lexicons
    for (let construct = 1; construct <= MAX_CONSTRUCTS; construct++) {
      if (aborted) break;

      let backoff = 2000;
      while (true) {
        try {
          const definition = await generateDefinition(
            SYSTEM_PROMPT,
            GRAMMAR_PROMPT(construct)
          );
          await qConsole(`---\n\n### 🧬 Construct ${construct}\n`, definition);
          break;
        } catch (err) {
          console.error(
            `Generation failed for Construct ${construct}. Retrying in ${backoff} ms`,
            err
          );
          await sleep(backoff);
          backoff = Math.min(backoff * 2, 60000);
        }
      }

      await sleep(5000); // pacing gap
    }
    if (aborted) {
      await qConsole('🚫 **Synthesis aborted.** The quantum forge sleeps.');
    } else {
      await qConsole('🔥 **QBL genesis complete.** Invoke & prosper.');
    }
  } catch (fatal) {
    await qConsole('💥 **Fatal error:**', String(fatal));
  }
})();
