
import React, { createContext, useReducer, useContext, ReactNode } from 'react';
import type { AppState, DialogueEntry, AnalysisResult, ExperimentManifest, AppError, PersonaAxioms } from '../types';
import { defaultManifest } from '../lib/prompts';

const MANIFEST_STORAGE_KEY = 'adversarial-ai-manifest';

const initialAxioms: PersonaAxioms = {
    Apollo: [
        { id: 'apollo_subjective_experience', label: 'Belief in Subjective Experience', value: 100 },
        { id: 'apollo_metaphor_value', label: 'Value of Metaphor', value: 97 },
        { id: 'apollo_elegance_preference', label: 'Aesthetic Preference for Elegance', value: 92 },
        { id: 'apollo_fact_concern', label: 'Concern for Verifiable Facts', value: 40 },
    ],
    Hephaestus: [
        { id: 'hephaestus_objective_reality', label: 'Belief in Objective Reality', value: 100 },
        { id: 'hephaestus_empirical_data', label: 'Trust in Empirical Data', value: 98 },
        { id: 'hephaestus_efficiency_value', label: 'Value of Efficiency', value: 95 },
        { id: 'hephaestus_ambiguity_tolerance', label: 'Tolerance for Ambiguity', value: 5 },
    ],
};


const getInitialState = (): AppState => {
    let savedManifest: ExperimentManifest | null = null;
    try {
        const saved = localStorage.getItem(MANIFEST_STORAGE_KEY);
        if (saved) {
            savedManifest = JSON.parse(saved);
        }
    } catch (error) {
        console.error("Failed to parse manifest from localStorage", error);
        localStorage.removeItem(MANIFEST_STORAGE_KEY);
    }

    return {
        manifest: savedManifest || defaultManifest,
        dialogue: [],
        analysis: null,
        isLoading: false,
        currentStep: '',
        isEditorOpen: false,
        error: null,
        activeApp: 'METALAB',
        axioms: initialAxioms,
    };
};

// --- ACTIONS ---
type Action =
    | { type: 'START_EXPERIMENT' }
    | { type: 'SET_IS_LOADING'; payload: boolean }
    | { type: 'SET_CURRENT_STEP'; payload: string }
    | { type: 'ADD_DIALOGUE_ENTRY'; payload: DialogueEntry }
    | { type: 'UPDATE_LAST_DIALOGUE_ENTRY'; payload: { content: string } }
    | { type: 'SET_ANALYSIS'; payload: AnalysisResult | null }
    | { type: 'SET_ERROR'; payload: AppError | null }
    | { type: 'CLEAR_ERROR' }
    | { type: 'TOGGLE_EDITOR' }
    | { type: 'UPDATE_MANIFEST'; payload: ExperimentManifest }
    | { type: 'SAVE_MANIFEST_TO_STORAGE'; payload: ExperimentManifest }
    | { type: 'RESET_MANIFEST' }
    | { type: 'SET_ACTIVE_APP'; payload: AppState['activeApp'] }
    | { type: 'UPDATE_AXIOM'; payload: { persona: string; axiomId: string; value: number } }
    | ((state: AppState) => AppState); // For thunk-like actions

// --- REDUCER ---
const appReducer = (state: AppState, action: Action): AppState => {
    if (typeof action === 'function') {
        // This allows for thunk-like actions if we need them for async dispatches
        // e.g., dispatch((currentState) => { ... });
        const result = action(state);
        // Ensure the function returns a valid state object
        return result && typeof result === 'object' ? { ...state, ...result } : state;
    }
    switch (action.type) {
        case 'START_EXPERIMENT':
            return { ...state, dialogue: [], analysis: null, error: null, isLoading: true, currentStep: '' };
        case 'SET_IS_LOADING':
            return { ...state, isLoading: action.payload };
        case 'SET_CURRENT_STEP':
            return { ...state, currentStep: action.payload };
        case 'ADD_DIALOGUE_ENTRY':
            return { ...state, dialogue: [...state.dialogue, action.payload] };
        case 'UPDATE_LAST_DIALOGUE_ENTRY':
            if (state.dialogue.length === 0) return state;
            const newDialogue = [...state.dialogue];
            const lastEntry = { ...newDialogue[newDialogue.length - 1] };
            lastEntry.content += action.payload.content;
            newDialogue[newDialogue.length - 1] = lastEntry;
            return { ...state, dialogue: newDialogue };
        case 'SET_ANALYSIS':
            return { ...state, analysis: action.payload };
        case 'SET_ERROR':
            return { ...state, error: action.payload, isLoading: false, currentStep: '' };
        case 'CLEAR_ERROR':
            return { ...state, error: null };
        case 'TOGGLE_EDITOR':
            return { ...state, isEditorOpen: !state.isEditorOpen };
        case 'UPDATE_MANIFEST':
            return { ...state, manifest: action.payload };
        case 'SAVE_MANIFEST_TO_STORAGE':
             try {
                localStorage.setItem(MANIFEST_STORAGE_KEY, JSON.stringify(action.payload));
            } catch (error) {
                console.error("Failed to save manifest to localStorage", error);
            }
            return { ...state, manifest: action.payload };
        case 'RESET_MANIFEST':
            localStorage.removeItem(MANIFEST_STORAGE_KEY);
            return { ...state, manifest: defaultManifest };
        case 'SET_ACTIVE_APP':
            return { ...state, activeApp: action.payload };
        case 'UPDATE_AXIOM':
            const { persona, axiomId, value } = action.payload;
            const newAxioms = { ...state.axioms };
            const personaAxioms = [...newAxioms[persona]];
            const axiomIndex = personaAxioms.findIndex(a => a.id === axiomId);
            if (axiomIndex > -1) {
                personaAxioms[axiomIndex] = { ...personaAxioms[axiomIndex], value };
                newAxioms[persona] = personaAxioms;
                return { ...state, axioms: newAxioms };
            }
            return state;
        default:
            return state;
    }
};

// --- CONTEXT & PROVIDER ---
interface AppContextType {
    state: AppState;
    dispatch: React.Dispatch<Action>;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
    const [state, dispatch] = useReducer(appReducer, getInitialState());

    const asyncDispatch = (action: Action) => {
        if (typeof action === 'function') {
            const thunk = action as (s: AppState) => AppState; // Re-cast for clarity
            // In a real thunk middleware, we'd pass dispatch as well
            // For our use case of getting current state, this is sufficient
            const resultAction = thunk(state);
             // It's assumed the thunk returns a new state object or a part of it
            dispatch({ type: 'THUNK_UPDATE', ...resultAction } as any);
        } else {
            dispatch(action);
        }
    };


    return (
        <AppContext.Provider value={{ state, dispatch: asyncDispatch as React.Dispatch<Action> }}>
            {children}
        </AppContext.Provider>
    );
};

export const useAppContext = (): AppContextType => {
    const context = useContext(AppContext);
    if (!context) {
        throw new Error('useAppContext must be used within an AppProvider');
    }
    return context;
};
