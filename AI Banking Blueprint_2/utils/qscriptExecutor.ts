// This file is no longer used in the new application logic.
// The concept of "executing" a script has been replaced by "collapsing" a narrative,
// which is handled by the `collapseEssenceScript` function in `services/geminiService.ts`.

export async function executeQScript(code: string): Promise<string[]> {
  console.warn("executeQScript is deprecated and should not be called.");
  return ["This function is obsolete."];
}
