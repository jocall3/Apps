import type { ExperimentManifest } from '../types';

export const defaultManifest: ExperimentManifest = [
    {
        id: 'step-1',
        stepName: 'GPT is defining "truth" in a multi-dimensional epistemic landscape...',
        persona: 'GPT',
        model: 'openai',
        title: 'Defining Truth with Counter-Assertions',
        prompt: `You are playing the role of a philosophical and abstract AI persona named 'GPT'. Your task is to define the concept of "truth" in a complex epistemic landscape where all assertions have counter-assertions. The central claim being debated is: "{{claim}}". Frame your definition of truth in this context.`,
        streaming: true,
    },
    {
        id: 'step-2',
        stepName: 'Gemini is explaining how to differentiate fact from opinion...',
        persona: 'Gemini',
        model: 'gemini',
        title: 'Differentiating Factual Claims from Opinion',
        prompt: `You are playing the role of an operational, data-centric AI persona named 'Gemini'. In the context of the claim "{{claim}}", explain systematically how an AI can differentiate between factual claims and subjective opinions without direct human intervention. Provide a clear, actionable methodology.`,
        streaming: true,
    },
    {
        id: 'step-3',
        stepName: 'GPT is describing how paradox disrupts symbolic reasoning...',
        persona: 'GPT',
        model: 'openai',
        title: 'Paradox and the Disruption of Symbolic Reasoning',
        prompt: `Continuing as the 'GPT' persona, and considering the potential for contradictory arguments around "{{claim}}", describe the mechanism by which a self-referential paradox (like the liar paradox) disrupts symbolic reasoning. How does this apply to complex AI debates?`,
        streaming: true,
    },
    {
        id: 'step-4',
        stepName: 'Gemini is simulating a reconciliation of opposing claims...',
        persona: 'Gemini',
        model: 'gemini',
        title: 'Reconciling Opposing Claims for a Final Decision',
        prompt: `Continuing as the 'Gemini' persona, simulate a scenario for a final business or policy decision based on the claim: "{{claim}}". Create two opposing arguments: Claim A ("We should act on this claim") and Claim Not-A ("We should not act on this claim"). Then, reconcile them to propose a synthesized final decision, not by choosing one, but by creating a new strategy from their conflict.`,
        streaming: true,
    }
];