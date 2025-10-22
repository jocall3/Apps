
export type Persona = 'GPT' | 'Gemini' | 'System' | 'Observer' | 'Apollo' | 'Hephaestus' | 'Ares' | 'Athena' | 'Dionysus' | 'Hera' | 'Hermes' | 'Hades';
export type ModelName = 'gemini' | 'openai';

export interface DialogueEntry {
  id: string;
  role: Persona;
  title: string;
  content: string;
}

export interface AnalysisResult {
  factVsOpinion: string;
  paradoxAnalysis: string;
  emergentSynthesis: string;
  conclusion: string;
}

export interface ExperimentStep {
  id:string; // Unique ID for React key prop and state management
  stepName: string;
  persona: Persona;
  model: ModelName;
  title: string; // Now a string template, e.g., "Defining Truth for '{{claim}}'"
  prompt: string; // Now a string template, e.g., "Your task is... The claim is: {{claim}}"
  streaming: boolean; // New flag to control real-time streaming
}

export type ExperimentManifest = ExperimentStep[];

export interface AppError {
  title: string;
  message: string;
}

export interface Axiom {
  id: string;
  label: string;
  value: number; // 0-100
}

export interface PersonaAxioms {
  [key: string]: Axiom[];
}

export interface AppState {
    manifest: ExperimentManifest;
    dialogue: DialogueEntry[];
    analysis: AnalysisResult | null;
    isLoading: boolean;
    currentStep: string;
    isEditorOpen: boolean;
    error: AppError | null;
    activeApp: 'METALAB' | 'LORE' | 'CHILD_PROTOCOL' | 'GENESIS';
    axioms: PersonaAxioms;
}

// --- Lore Types ---
export interface LoreDocument {
    id: string;
    title: string;
    content: string | React.ReactNode;
    author?: string;
}

export interface CaseFile extends LoreDocument {
    thesis: string;
    antithesis: string;
    synthesis: string;
    chaosInjection?: string;
}

export interface PersonnelFile extends LoreDocument {
    designation: string;
    class: string;
    portfolio: string;
    profile: {
        archetype: string;
        disposition: string;
        strengths: string;
        weaknesses: string;
    };
    notes: string;
}

export interface BestiaryEntry extends LoreDocument {
    appearance: string;
    behavior: string;
    habitat: string;
    jesterNote: string;
}

export interface ChildLogEntry {
    cycle: number;
    title: string;
    input?: string;
    inputType?: string;
    environment?: string;
    action?: string;
    observation?: string;
    internalState: {
        status: string;
        analysis?: string;
        hypothesis?: string;
        test?: string;
        conclusion?: string;
        anomaly?: string;
        formulation?: string;
    };
    output?: string;
    log: string;
}
