/**
 * @license
 * SPDX-License-Identifier: QBL-1.0
 *
 * QuantumLexX – Codex Genesis Engine
 * Authored by James Burvel O'Callaghan III for Citibank Demo Business Inc.
 *
 * Purpose:
 * 🚨 Forge the Quantum Banking Lexicon (QBL) — a sovereign post-blockchain syntax.
 * 🔮 Each construct is a philosophical opcode entangled in fiscal metaphysics.
 *
 * Invocation:
 * Paste into a TS‑aware bundler. Set `process.env.API_KEY` (Gemini-compatible).
 * When run, the system will stream each construct with cinematic techno-prophetic output.
 *
 * Quantum Controls
 * ────────────────────────────────────────────────
 * ▸ `window.stopGenesis()` – graceful halt of lexicon emergence
 * ▸ `constructCount` – total constructs to manifest (default: 66)
 */

import { marked } from 'marked';
import OpenAI, {
  type ClientOptions,
  type ChatCompletionMessageParam,
} from 'openai';

// ────────────────────────────────────────────────
// ⚙️ INIT: ENV and OpenAI Core
// ────────────────────────────────────────────────

const API_KEY = process.env.API_KEY;
if (!API_KEY) throw new Error('🔒 Missing API_KEY — cannot access Gemini language stream.');

const openai = new OpenAI({
  apiKey: API_KEY,
  baseURL: 'https://generativelanguage.googleapis.com/v1beta/openai/',
  dangerouslyAllowBrowser: true,
} as ClientOptions);

// ────────────────────────────────────────────────
// 🧠 Quantum Console Renderer
// ────────────────────────────────────────────────

async function quantumConsole(...md: string[]): Promise<void> {
  const section = document.createElement('section');
  Object.assign(section.style, {
    background: 'radial-gradient(circle at 30% 30%, #0f172a, #1e293b)',
    border: '2px solid #14b8a6',
    color: '#d1fae5',
    padding: '1.75rem',
    fontFamily: '"JetBrains Mono", monospace',
    fontSize: '0.95rem',
    borderRadius: '22px',
    margin: '2rem 0',
    boxShadow: '0 0 40px rgba(34,211,238,0.15)',
    whiteSpace: 'pre-wrap',
  } as Partial<CSSStyleDeclaration>);

  const html = await Promise.all(md.map((m) => marked.parse(m)));
  section.innerHTML = html.join('');
  document.body.appendChild(section);
}

// ────────────────────────────────────────────────
// 🔁 Engine Helpers
// ────────────────────────────────────────────────

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

async function invokeLLM(messages: ChatCompletionMessageParam[]): Promise<string> {
  const res = await openai.chat.completions.create({
    model: 'gemini-2.0-flash',
    messages,
  });
  const output = res.choices?.[0]?.message?.content ?? '';
  if (!output.length) throw new Error('🧨 Empty stream from LLM');
  return output;
}

// ────────────────────────────────────────────────
// 📜 Prompts of Power
// ────────────────────────────────────────────────

const SYSTEM_PROMPT = `You are QBL-Core, a metaphysical AGI forged by James Burvel O'Callaghan III. Define constructs in a sacred, cinematic tone. Each entry must feel like discovering lost knowledge encoded in light.`;

const LEXICON_PROMPT = (n: number) => `## ⚛ Construct ${n}

Define Construct ${n} of QBL (Quantum Banking Language). Include:

1. **Syntax** — formal QBL structure, written clearly.
2. **Example** — use \`\`\`qbl\n...\n\`\`\`.
3. **Quantum Logic** — how the construct mirrors quantum phenomena (e.g., entanglement, tunneling, decoherence).
4. **Financial Application** — how this enables a sovereign banking act (e.g., multisig warp wallets, inflation dislocation, predictive liquidity scripting).`;

// ────────────────────────────────────────────────
// 🚦 Control State
// ────────────────────────────────────────────────

let HALT = false;
(window as any).stopGenesis = (): void => {
  HALT = true;
  console.info('⚠️ Lexicon generation paused.');
};

// ────────────────────────────────────────────────
// 🧬 Main QuantumLexX Orchestrator
// ────────────────────────────────────────────────

(async function forgeQBL(): Promise<void> {
  try {
    await quantumConsole('## 🧬 QuantumLexX Console', 'Welcome, Architect. Commencing genesis of the Quantum Banking Language…');

    const constructCount = 66;
    for (let c = 1; c <= constructCount; c++) {
      if (HALT) break;

      let retry = 2000;
      while (true) {
        try {
          const result = await invokeLLM([
            { role: 'system', content: SYSTEM_PROMPT },
            { role: 'user', content: LEXICON_PROMPT(c) },
          ]);
          await quantumConsole(`### 🧩 Construct ${c}`, result);
          break;
        } catch (err) {
          console.warn(`⚠️ Retry: Construct ${c} failed – next attempt in ${retry}ms`, err);
          await sleep(retry);
          retry = Math.min(retry * 2, 64000);
        }
      }

      await sleep(3500); // Temporal spacing
    }

    await quantumConsole('✅ **QuantumLexX Finalized**', 'Invoke responsibly. You are now the Keeper of Code.');
  } catch (fatal) {
    await quantumConsole('🔥 **Critical Halt**', String(fatal));
  }
})();
