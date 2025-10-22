# Technical Deep Dive: The AI Pipeline

The Genesis Engine's AI pipeline is a state-of-the-art multi-agent system that simulates the workflow of a world-class startup incubator. Each stage is handled by a purpose-built AI agent, ensuring a blend of creativity, analytical rigor, and domain-specific expertise.

---

### **Stage 1: The Incubation Chamber (Adversarial Synthesis)**

This is the core strategic phase, managed by the Genesis Orchestrator.

1.  **Agent: The Dreamer**
    *   **Model:** GPT-class Large Language Model (e.g., GPT-4o).
    *   **Tuning:** High temperature (e.g., 0.9) to maximize creativity.
    *   **Prompting:** System prompt emphasizes divergent thinking, blue-sky ideation, and brand storytelling. "You are a visionary entrepreneur. Take this user's spark and imagine the grandest possible version of this business. Ignore constraints for now."
    *   **Input:** Raw user prompt.
    *   **Output:** A rich, narrative-driven document describing the business concept, mission, vision, and target audience persona.

2.  **Agent: The Realist**
    *   **Model:** Gemini-class Large Language Model (e.g., Gemini 2.5 Flash).
    *   **Tuning:** Low temperature (e.g., 0.2) for factuality and precision.
    *   **Prompting:** System prompt emphasizes convergent thinking, data analysis, and risk assessment. It is given access to real-time search grounding tools (Google Search). "You are a pragmatic market analyst and CFO. Take this business concept and stress-test it against reality. Provide a market size analysis, competitive landscape, SWOT analysis, and a list of key operational hurdles."
    *   **Input:** The Dreamer's output document.
    *   **Output:** A structured report with data, tables, and a risk matrix.

3.  **Agent: The Strategist**
    *   **Model:** Gemini-class model with advanced reasoning capabilities.
    *   **Tuning:** Medium temperature (e.g., 0.5) to balance creativity and logic.
    *   **Prompting:** The most complex prompt in the system. "You are a seasoned CEO. You have received a visionary pitch from your creative director (The Dreamer) and a sobering analysis from your CFO (The Realist). Your task is to synthesize these into a viable, actionable business plan. Create a phased roadmap (MVP, Growth, Scale) that preserves the core vision while mitigating the identified risks."
    *   **Input:** Both The Dreamer's and The Realist's outputs.
    *   **Output:** The final, approved **Core Business Strategy Document**.

---

### **Stage 2: The Assembly Line (Specialist Agents)**

The Core Business Strategy Document is passed to a series of parallel-processing specialist agents.

*   **LegalBot:**
    *   **Model:** LLM fine-tuned on legal documents and incorporation regulations.
    *   **Task:** Parses the strategy document for business name, structure (LLC, Sole Prop), and industry to generate the correct legal filings for the user's state via an integrated API.

*   **BrandBot:**
    *   **Model:** A pipeline of models: LLM for name generation, followed by an image generation model (e.g., Imagen 4.0) for logo and branding assets.
    *   **Task:** Generates a list of available business names, a logo, color palette, and a simple brand style guide.

*   **MarketBot:**
    *   **Model:** LLM with search grounding and fine-tuning on marketing case studies.
    *   **Task:** Creates a detailed 90-day marketing plan, target audience ad copy, and a content calendar for social media.

*   **FinanceBot:**
    *   **Model:** LLM with strong mathematical and financial reasoning capabilities.
    *   **Task:** Generates a 3-year financial projection (P&L, Cash Flow), identifies startup costs, and configures Stripe/Plaid API integrations.

*   **CodeBot:**
    *   **Model:** LLM specialized in code generation (HTML, CSS, JS, React).
    *   **Task:** Generates the code for a responsive landing page or a basic Shopify theme, ready for one-click deployment via Vercel or a similar platform.
