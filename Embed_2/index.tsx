import { GoogleGenAI } from "@google/genai";

// --- DOM Elements ---
const fileInput = document.getElementById('file-input') as HTMLInputElement;
const fileList = document.getElementById('file-list') as HTMLUListElement;
const processButton = document.getElementById('process-button') as HTMLButtonElement;
const statusLog = document.getElementById('status-log') as HTMLDivElement;
const chatForm = document.getElementById('chat-form') as HTMLFormElement;
const chatInput = document.getElementById('chat-input') as HTMLInputElement;
const chatSubmit = document.getElementById('chat-submit') as HTMLButtonElement;
const chatContainer = document.getElementById('chat-container') as HTMLDivElement;

// --- State ---
let files: File[] = [];
let knowledgeBase: { text: string; embedding: number[] }[] = [];
let isProcessing = false;

// --- Gemini AI Client ---
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

// --- Event Listeners ---
fileInput.addEventListener('change', handleFileChange);
processButton.addEventListener('click', processFiles);
chatForm.addEventListener('submit', handleChatSubmit);

// --- Functions ---

/**
 * Handles the file selection event.
 */
function handleFileChange() {
    files = Array.from(fileInput.files || []);
    updateFileList();
    processButton.disabled = files.length === 0;
}

/**
 * Updates the UI to show the names of selected files.
 */
function updateFileList() {
    fileList.innerHTML = '';
    files.forEach(file => {
        const li = document.createElement('li');
        li.textContent = file.name;
        fileList.appendChild(li);
    });
}

/**
 * Sets the processing state and updates the UI accordingly.
 */
function setProcessingState(processing: boolean) {
    isProcessing = processing;
    fileInput.disabled = processing;
    processButton.disabled = processing || files.length === 0;
    chatInput.disabled = processing || knowledgeBase.length === 0;
    chatSubmit.disabled = processing || knowledgeBase.length === 0;
}

/**
 * Logs a status message to the UI.
 * @param {string} message - The message to log.
 * @param {'log' | 'error' | 'success'} type - The type of message.
 * @param {boolean} showSpinner - Whether to show a loading spinner.
 */
function updateStatus(message: string, type: 'log' | 'error' | 'success' = 'log', showSpinner = false) {
    const logEntry = document.createElement('p');
    if (showSpinner) {
        const spinner = document.createElement('div');
        spinner.className = 'spinner';
        logEntry.appendChild(spinner);
    }
    const textNode = document.createTextNode(` ${message}`);
    logEntry.appendChild(textNode);

    if (type === 'error') logEntry.style.color = 'red';
    if (type === 'success') logEntry.style.color = 'green';
    
    statusLog.appendChild(logEntry);
    statusLog.scrollTop = statusLog.scrollHeight;
}

/**
 * Reads, chunks, and generates embeddings for the selected files.
 */
async function processFiles() {
    if (files.length === 0) return;

    setProcessingState(true);
    knowledgeBase = [];
    statusLog.innerHTML = '';
    updateStatus('Starting file processing...', 'log', true);

    try {
        const fileContents = await Promise.all(files.map(file => file.text()));
        updateStatus('Files read successfully.');

        const chunks = fileContents.flatMap(content => chunkText(content));
        updateStatus(`Created ${chunks.length} text chunks.`);

        updateStatus('Generating embeddings... (This may take a moment)', 'log', true);
        // Process chunks in batches to avoid API rate limits
        const batchSize = 100;
        for (let i = 0; i < chunks.length; i += batchSize) {
            const batch = chunks.slice(i, i + batchSize);
            const response = await ai.models.embedContent({
                model: 'gemini-embedding-001',
                contents: batch,
                taskType: 'RETRIEVAL_DOCUMENT'
            });
            const embeddings = response.embeddings.map(e => e.values);
            batch.forEach((chunk, index) => {
                knowledgeBase.push({ text: chunk, embedding: embeddings[index] });
            });
            updateStatus(`Processed ${i + batch.length} of ${chunks.length} chunks...`);
        }

        updateStatus('Knowledge base created successfully!', 'success');
        
    } catch (error) {
        updateStatus(`Error: ${(error as Error).message}`, 'error');
        console.error(error);
    } finally {
        setProcessingState(false);
    }
}

/**
 * Splits text into smaller chunks based on paragraphs.
 * @param {string} text - The text to chunk.
 * @returns {string[]} An array of text chunks.
 */
function chunkText(text: string): string[] {
    const paragraphs = text.split(/\n\s*\n/).filter(p => p.trim().length > 0);
    // Further split long paragraphs if needed, but this is a simple start.
    return paragraphs;
}

/**
 * Handles the chat form submission.
 */
async function handleChatSubmit(e: Event) {
    e.preventDefault();
    const query = chatInput.value.trim();
    if (!query) return;

    chatInput.value = '';
    addChatMessage(query, 'user');

    const loadingIndicator = addChatMessage('Thinking...', 'model', true);
    setProcessingState(true);

    try {
        // 1. Embed the user's query
        const queryEmbeddingResponse = await ai.models.embedContent({
            model: 'gemini-embedding-001',
            contents: [query],
            taskType: 'RETRIEVAL_QUERY'
        });
        const queryEmbedding = queryEmbeddingResponse.embeddings[0].values;

        // 2. Find the most relevant documents in the knowledge base
        const relevantDocs = findBestMatches(queryEmbedding, 5);

        // 3. Construct the prompt for the chat model
        const context = relevantDocs.map(doc => doc.text).join('\n---\n');
        const prompt = `You are a helpful assistant. Answer the user's question based ONLY on the following context. If the context does not contain the answer, state that you cannot answer based on the provided information.

CONTEXT:
${context}

QUESTION:
${query}`;

        // 4. Call the generative model
        const chatResponse = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: prompt
        });

        const answer = chatResponse.text;
        loadingIndicator.remove();
        addChatMessage(answer, 'model');

    } catch (error) {
        loadingIndicator.remove();
        addChatMessage(`Sorry, an error occurred: ${(error as Error).message}`, 'model');
        console.error(error);
    } finally {
        setProcessingState(false);
        chatInput.focus();
    }
}

/**
 * Adds a message to the chat container.
 * @param {string} text - The message text.
 * @param {'user' | 'model'} role - The role of the sender.
 * @param {boolean} isLoading - Whether this is a loading message.
 * @returns {HTMLDivElement} The created message element.
 */
function addChatMessage(text: string, role: 'user' | 'model', isLoading = false): HTMLDivElement {
    const messageDiv = document.createElement('div');
    messageDiv.className = `chat-message ${role}`;
    
    if (isLoading) {
        messageDiv.classList.add('loading');
        const spinner = document.createElement('div');
        spinner.className = 'spinner';
        messageDiv.appendChild(spinner);
    }

    const p = document.createElement('p');
    p.textContent = text;
    messageDiv.appendChild(p);
    
    chatContainer.appendChild(messageDiv);
    chatContainer.scrollTop = chatContainer.scrollHeight;
    return messageDiv;
}

/**
 * Calculates the cosine similarity between two vectors.
 */
function cosineSimilarity(vecA: number[], vecB: number[]): number {
    let dotProduct = 0;
    let normA = 0;
    let normB = 0;
    for (let i = 0; i < vecA.length; i++) {
        dotProduct += vecA[i] * vecB[i];
        normA += vecA[i] * vecA[i];
        normB += vecB[i] * vecB[i];
    }
    return dotProduct / (Math.sqrt(normA) * Math.sqrt(normB));
}

/**
 * Finds the best matching documents from the knowledge base.
 * @param {number[]} queryEmbedding - The embedding of the user's query.
 * @param {number} count - The number of matches to return.
 * @returns {{ text: string; embedding: number[] }[]} The best matching documents.
 */
function findBestMatches(queryEmbedding: number[], count: number): { text: string; embedding: number[] }[] {
    const similarities = knowledgeBase.map((doc, index) => ({
        index,
        similarity: cosineSimilarity(queryEmbedding, doc.embedding),
    }));

    similarities.sort((a, b) => b.similarity - a.similarity);

    return similarities.slice(0, count).map(sim => knowledgeBase[sim.index]);
}
