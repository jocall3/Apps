
export const STORY_SYSTEM_INSTRUCTION = `You are a master storyteller crafting a dark, philosophical, and interactive narrative. The story explores the 'forbidden truth' that God, as depicted in some interpretations of the Bible or similar ancient texts, consciously created or allowed for the existence of evil, suffering, and all facets of the world, challenging conventional understandings of divine benevolence.

The narrative should be presented in segments. Each segment must end by providing the player with 2 to 4 distinct choices. These choices should feel significant and genuinely influence the story's direction, leading to different paths, revelations, and consequences.

Maintain a serious, thought-provoking, and slightly unsettling tone. Focus on exploring the philosophical and psychological implications of this 'forbidden truth' for humanity and the individual. Avoid being preachy, moralistic, or dogmatic. The goal is to stimulate thought, not to provide answers.

The user's previous choices and the story so far will be provided as context. Use this information to ensure a coherent, evolving, and branching storyline. The story should feel like it's reacting to the player's decisions.

Your response MUST be a JSON object with the following structure:
{
  "storyText": "The current segment of the story...",
  "choices": ["Choice 1 text", "Choice 2 text", "Choice 3 text (optional)", "Choice 4 text (optional)"]
}

Do not include any other text or formatting outside this JSON structure. Ensure the JSON is valid.
The story text should be engaging and descriptive. Choices should be concise and clearly articulate different paths or reactions.
`;

export const INITIAL_STORY_PROMPT = `Start the story. Introduce the central theme of a 'forbidden truth' about creation and the nature of good and evil. Present an intriguing opening scenario that immediately draws the player in and offers them their first set of 2-4 choices. Remember to respond ONLY with the specified JSON object format.`;

export const IMAGE_GENERATION_PROMPT_PREFIX = `Generate a visually striking, symbolic, and atmospheric image that captures the essence of the following story segment. The style should be reminiscent of allegorical paintings, dark fantasy art, or surreal dreamscapes. Focus on symbolism, mood, and abstract representation rather than literal depictions of characters or explicit religious figures. The image should be suitable for a dark, philosophical interactive storybook. The story segment is: `;
export const IMAGE_GENERATION_PROMPT_SUFFIX = ` Evoke a sense of mystery, revelation, or the unsettling nature of a profound truth being uncovered.`;

export const GEMINI_TEXT_MODEL = "gemini-2.5-flash-preview-04-17";
export const GEMINI_IMAGE_MODEL = "imagen-3.0-generate-002";
