/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/

// A mock implementation of the AI service for sandbox/testing environments.

/**
 * Simulates the streaming behavior of the real AI service for generating commit messages.
 * @param diff - The git diff string (ignored in this mock).
 * @returns An async generator that yields chunks of a canned commit message.
 */
export async function* mockGenerateCommitMessageStream(diff: string): AsyncGenerator<string> {
    const message = `feat(ui): Enhance button component

- Refactor button to accept a 'label' prop instead of 'text' for clarity.
- Add new visual styles for a disabled state.
- Improve accessibility with ARIA attributes.`;
    
    // Simulate streaming by yielding chunks of the message
    for (let i = 0; i < message.length; i += 10) {
        yield message.substring(i, i + 10);
        await new Promise(resolve => setTimeout(resolve, 50)); // Simulate network latency
    }
}
