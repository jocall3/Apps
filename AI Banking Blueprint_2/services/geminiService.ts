
import { GoogleGenAI } from "@google/genai";
import { ConduitLine, ImplementationBlock } from '../types';

if (!process.env.API_KEY) {
  throw new Error("API_KEY environment variable not set.");
}

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const MODULE_DELIMITERS = {
  concepts: "---CONCEPTS---",
  implementations: "---IMPLEMENTATIONS---",
  implication: "---IMPLICATION---",
  codeBlock: "---CODE_BLOCK---",
  title: "---TITLE---"
};

export interface GeneratedModuleDetails {
  introduction: string;
  coreConcepts: string;
  implementations: ImplementationBlock[];
  strategicImplication: string;
}

export async function generateModuleDetails(title: string): Promise<GeneratedModuleDetails> {
  const prompt = `
    You are an expert-level FinTech systems architect and Python engineer, writing a chapter for an "AI Banking Blueprint".
    The chapter title is: "${title}".

    Your task is to generate a formal, expert-grade technical specification focused on integrating Plaid, Stripe, and Modern Treasury APIs to solve a problem within this domain. It must have four distinct parts, separated by specific delimiters.

    1.  **Introduction:** A formal overview of the module's domain. Explain the specific problem that integrating Plaid (for data/account linking), Stripe (for payment initiation), and Modern Treasury (for payment operations/ledgering) solves in this context.

    2.  **Core Concepts:** Use the delimiter "${MODULE_DELIMITERS.concepts}". Provide a deep, academic-level explanation of a key architectural concept required for this three-way integration. Examples: Idempotency keys across distributed systems, webhook security and validation, or data synchronization strategies between these platforms.

    3.  **Python Implementation Patterns:** Use the delimiter "${MODULE_DELIMITERS.implementations}". Provide exactly THREE distinct, expert-level Python code examples. Each example must demonstrate a different part of the integration workflow. Each must start with a title line like "${MODULE_DELIMITERS.title} <Title of Code Block>" and be separated by "${MODULE_DELIMITERS.codeBlock}".
        - Example 1: Might show using Plaid Link to get a 'processor_token' for Stripe or Modern Treasury.
        - Example 2: Might show using the Plaid token to create a Stripe charge or customer.
        - Example 3: Might show creating a Payment Order in Modern Treasury and reconciling it against a Stripe transaction, updating an internal ledger.
        - **Crucially, the code must be realistic Python, using hypothetical SDK calls like 'plaid_client', 'stripe', and 'modern_treasury'.**

    4.  **Strategic Implication:** Use the delimiter "${MODULE_DELIMITERS.implication}". Pose a single, thought-provoking strategic question about the long-term implications of building a bank on this specific API-driven stack.

    Generate the entry for "${title}". Adhere strictly to the format and delimiters.
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: { temperature: 0.3 }
    });
    
    const text = response.text;
    if (typeof text !== 'string' || !text.trim()) {
      throw new Error("The AI returned an empty response. Could not retrieve module details.");
    }
    
    const conceptsSplit = text.split(MODULE_DELIMITERS.concepts);
    const introduction = conceptsSplit[0].trim();
    
    const implementationsSplit = (conceptsSplit[1] || "").split(MODULE_DELIMITERS.implementations);
    const coreConcepts = implementationsSplit[0].trim();
    
    const implicationSplit = (implementationsSplit[1] || "").split(MODULE_DELIMITERS.implication);
    const implementationsRaw = implicationSplit[0].trim();
    
    const strategicImplication = implicationSplit[1] ? implicationSplit[1].trim() : "How will quantum computing impact the security and performance of this domain?";

    const implementations: ImplementationBlock[] = implementationsRaw.split(MODULE_DELIMITERS.codeBlock).map(block => {
      const trimmedBlock = block.trim();
      if (!trimmedBlock) return null;
      const titleSplit = trimmedBlock.split('\n');
      const titleLine = titleSplit.shift() || '';
      const title = titleLine.replace(MODULE_DELIMITERS.title, '').trim();
      const code = titleSplit.join('\n').trim();
      return { title, code, language: 'python' };
    }).filter((b): b is ImplementationBlock => b !== null);

    if (implementations.length === 0 && implementationsRaw) {
        // Fallback for when CODE_BLOCK delimiter is missing
        const titleSplit = implementationsRaw.split('\n');
        const titleLine = titleSplit.shift() || '';
        const title = titleLine.replace(MODULE_DELIMITERS.title, '').trim() || "Implementation Pattern";
        const code = titleSplit.join('\n').trim();
        implementations.push({ title, code, language: 'python' });
    }

    return { introduction, coreConcepts, implementations, strategicImplication };

  } catch (error) {
    console.error("Error generating module details:", error);
    if (error instanceof Error) {
        throw new Error(`Failed to generate content: ${error.message}.`);
    }
    throw new Error("An unknown error occurred while generating content.");
  }
}

export async function analyzeImplementation(pattern: string, moduleTitle: string): Promise<string> {
    const prompt = `
      As an expert FinTech systems architect and senior Python developer, analyze the following Python implementation. This code is part of a larger system integrating Plaid, Stripe, and Modern Treasury, related to the domain of "${moduleTitle}".

      Provide a formal analysis focusing on:
      - **Error Handling & Resiliency:** How would this code behave during API outages from Plaid, Stripe, or Modern Treasury? What retry logic is missing?
      - **Security:** What are the potential security vulnerabilities (e.g., handling of API keys, webhook validation, idempotency key abuse)?
      - **Scalability:** How will this pattern perform under high transaction volume? What are the potential bottlenecks?
      - **Data Consistency:** What are the risks of data falling out of sync between the three platforms and the bank's internal ledger?

      Implementation Pattern (Python):
      ---
      ${pattern}
      ---

      Formal Architectural Analysis:
    `;
    
    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: prompt,
            config: { temperature: 0.5 }
        });
        const text = response.text;
        if (typeof text !== 'string' || !text.trim()) {
            throw new Error("The analysis returned no output.");
        }
        return text;
    } catch (error) {
        console.error("Error analyzing implementation:", error);
        throw new Error("The implementation could not be analyzed.");
    }
}

export async function getResearchAssistantResponse(question: string, history: ConduitLine[]): Promise<string> {
    const historyText = history.map(line => `${line.author === 'user' ? 'User' : 'Assistant'}: ${line.text}`).join('\n');

    const prompt = `
        You are a formal AI research assistant with deep expertise in FinTech, AI engineering (Gemini, OpenAI), and financial service APIs (Stripe, Plaid, Modern Treasury). A user is asking a technical question.
        Provide a clear, accurate, and expert-level response. Use the conversation history for context. Your goal is to provide precise, production-grade information.

        Conversation History:
        ${historyText}

        User's Query: "${question}"

        Your Expert Response:
    `;

    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: prompt,
            config: { temperature: 0.6 }
        });
        const text = response.text;
        if (typeof text !== 'string' || !text.trim()) {
            throw new Error("No response available.");
        }
        return text;
    } catch (error) {
        console.error("Error getting research assistant response:", error);
        throw new Error("The AI assistant is currently unavailable.");
    }
}

// This function is not used in the current UI but kept for potential future use.
export async function synthesizeParadigms(axioms: {title: string; content: any}[]): Promise<string> {
    const axiomData = axioms.map(p => 
        `Pillar: "${p.title}"\nIntroduction: ${p.content.introduction}\nCore Concepts: ${p.content.coreConcepts}`
    ).join('\n\n---\n\n');

    const prompt = `
        You are a chief systems architect at a major digital bank.
        Your task is to synthesize a novel architectural pattern or financial product specification that unifies several foundational banking pillars.
        Do not simply summarize the pillars. Propose a new, unified system. Define its components, data flows, and explain how it elegantly combines the provided pillars to solve a complex problem in finance.

        The pillars to synthesize are:
        ---
        ${axiomData}
        ---

        Proposed Architectural Specification:
    `;

    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: prompt,
            config: { temperature: 0.7 }
        });
        const text = response.text;
        if (typeof text !== 'string' || !text.trim()) {
            throw new Error("The synthesis resulted in a null-state. No paradigm could be formed.");
        }
        return text;
    } catch (error) {
        console.error("Error synthesizing paradigms:", error);
        throw new Error("The system could not compute the synthesis.");
    }
}
