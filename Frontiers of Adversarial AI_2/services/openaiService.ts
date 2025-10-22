import type { AppError } from '../types';

const OPENAI_API_URL = 'https://api.openai.com/v1/chat/completions';
const API_KEY = process.env.OPENAI_KEY as string;

const createError = (title: string, message: string): AppError => ({ title, message });

const checkApiKey = () => {
    if (!API_KEY) {
        console.error("OpenAI API key is not set in process.env.OPENAI_KEY");
        throw createError(
            "Configuration Error",
            "OpenAI API key is missing. Please ensure it is set in the environment variables."
        );
    }
};

async function generateText(prompt: string): Promise<string> {
    checkApiKey();
    const body = {
        model: 'gpt-4o-mini',
        messages: [{ role: 'user', content: prompt }],
        max_tokens: 1024,
        temperature: 0.3,
    };

    try {
        const response = await fetch(OPENAI_API_URL, {
            method: 'POST',
            headers: { 'Authorization': `Bearer ${API_KEY}`, 'Content-Type': 'application/json' },
            body: JSON.stringify(body),
        });

        if (!response.ok) {
            const errorData = await response.json();
            throw createError(`OpenAI API Error (${response.status})`, errorData.error?.message || `Request failed.`);
        }

        const json = await response.json();
        return (json.choices?.[0]?.message?.content ?? '').trim();
    } catch (error: any) {
        if (error.title && error.message) throw error;
        throw createError("Network/Client Error", `Failed to communicate with OpenAI API. (Message: ${error.message || 'Unknown'})`);
    }
}

async function* generateTextStream(prompt: string): AsyncGenerator<string, void, unknown> {
    checkApiKey();
    const body = {
        model: 'gpt-4o-mini',
        messages: [{ role: 'user', content: prompt }],
        max_tokens: 1024,
        temperature: 0.3,
        stream: true,
    };

    try {
        const response = await fetch(OPENAI_API_URL, {
            method: 'POST',
            headers: { 'Authorization': `Bearer ${API_KEY}`, 'Content-Type': 'application/json' },
            body: JSON.stringify(body),
        });

        if (!response.ok || !response.body) {
            const errorData = await response.json();
            throw createError(`OpenAI API Error (${response.status})`, errorData.error?.message || `Request failed.`);
        }

        const reader = response.body.getReader();
        const decoder = new TextDecoder();
        let buffer = '';

        while (true) {
            const { done, value } = await reader.read();
            if (done) break;

            buffer += decoder.decode(value, { stream: true });
            const lines = buffer.split('\n');
            buffer = lines.pop() || '';

            for (const line of lines) {
                if (line.startsWith('data: ')) {
                    const data = line.substring(6);
                    if (data.trim() === '[DONE]') {
                        return;
                    }
                    try {
                        const parsed = JSON.parse(data);
                        const content = parsed.choices?.[0]?.delta?.content;
                        if (content) {
                            yield content;
                        }
                    } catch (e) {
                        console.error('Error parsing stream data:', e);
                    }
                }
            }
        }
    } catch (error: any) {
        if (error.title && error.message) throw error;
        throw createError("Streaming Error", `Failed to stream from OpenAI API. (Message: ${error.message || 'Unknown'})`);
    }
}

export const openaiService = {
    generateText,
    generateTextStream,
};