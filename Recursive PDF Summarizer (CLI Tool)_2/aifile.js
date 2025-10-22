
/**
 * Recursive PDF Summarizer CLI
 * 
 * This script recursively scans a directory for PDF files and generates a summary for each
 * using the Google Gemini API.
 * 
 * Pre-requisites:
 * 1. Node.js installed.
 * 2. An environment variable named API_KEY must be set with your Google Gemini API key.
 *    (e.g., export API_KEY="your_api_key_here")
 * 3. Run `npm install @google/genai` to install the required library.
 *
 * Usage:
 * node aifile.js <path-to-directory>
 */

// Use CommonJS require for compatibility in standard Node.js environments
const { GoogleGenAI } = require("@google/genai");
const fs = require("fs/promises");
const path = require("path");

// --- Configuration ---
const MODEL_NAME = "gemini-2.5-flash";
const API_KEY = process.env.API_KEY;

/**
 * Initializes and returns a GoogleGenAI client instance.
 * @returns {GoogleGenAI}
 */
function initializeAI() {
    if (!API_KEY) {
        console.error("\x1b[31m%s\x1b[0m", "ERROR: API_KEY environment variable not set.");
        console.log("Please set the API_KEY environment variable with your Google Gemini API key.");
        process.exit(1);
    }
    return new GoogleGenAI({ apiKey: API_KEY });
}

/**
 * Recursively finds all PDF files in a given directory.
 * @param {string} dir - The directory to search in.
 * @returns {Promise<string[]>} A promise that resolves to an array of PDF file paths.
 */
async function findPdfFiles(dir) {
    let pdfs = [];
    try {
        const entries = await fs.readdir(dir, { withFileTypes: true });
        for (const entry of entries) {
            const fullPath = path.resolve(dir, entry.name);
            if (entry.isDirectory()) {
                // Recursively search in subdirectories
                pdfs = pdfs.concat(await findPdfFiles(fullPath));
            } else if (path.extname(entry.name).toLowerCase() === '.pdf') {
                // Add PDF file path to the list
                pdfs.push(fullPath);
            }
        }
    } catch (error) {
        // Ignore directories that can't be read (e.g., due to permissions)
        console.warn(`\x1b[33m%s\x1b[0m`, `Warning: Could not read directory ${dir}. Skipping. Error: ${error.message}`);
    }
    return pdfs;
}

/**
 * Generates a summary for a given PDF file using the Gemini API.
 * @param {GoogleGenAI} ai - The AI client instance.
 * @param {string} filePath - The path to the PDF file.
 * @returns {Promise<string>} A promise that resolves to the summary text.
 */
async function summarizePdf(ai, filePath) {
    try {
        const fileBuffer = await fs.readFile(filePath);
        const base64EncodedData = fileBuffer.toString("base64");

        const filePart = {
            inlineData: {
                data: base64EncodedData,
                mimeType: "application/pdf",
            },
        };

        const prompt = `You are an expert document analyst. Provide a concise summary of this PDF document. The summary should capture the key points, main arguments, and conclusions. Format the output clearly in markdown.`;

        const response = await ai.models.generateContent({
            model: MODEL_NAME,
            contents: [{ parts: [{ text: prompt }, filePart] }]
        });
        
        return response.text;
    } catch (error) {
        let errorMessage = "Failed to generate summary due to an API error.";
        if (error instanceof Error) {
            errorMessage = `Failed to generate summary. Error: ${error.message}`;
        }
        return errorMessage;
    }
}


/**
 * The main function to orchestrate the PDF summarization process.
 */
async function main() {
    console.log("\x1b[36m%s\x1b[0m", "--- Recursive PDF Summarizer ---");

    const ai = initializeAI();
    
    const rootDir = process.argv[2];
    if (!rootDir) {
        console.error("\x1b[31m%s\x1b[0m", "Error: Please provide a directory path as an argument.");
        console.log("Usage: node aifile.js <path-to-your-directory>");
        process.exit(1);
    }
    
    try {
        const stats = await fs.stat(rootDir);
        if (!stats.isDirectory()) {
            console.error("\x1b[31m%s\x1b[0m", `Error: The provided path "${rootDir}" is not a directory.`);
            process.exit(1);
        }
    } catch (error) {
        console.error("\x1b[31m%s\x1b[0m", `Error: Could not access the directory "${rootDir}". Please ensure it exists and you have permissions to read it.`);
        process.exit(1);
    }

    console.log(`\nScanning for PDF files in "${path.resolve(rootDir)}"...`);
    const pdfFiles = await findPdfFiles(rootDir);

    if (pdfFiles.length === 0) {
        console.log("\x1b[33m%s\x1b[0m", "No PDF files found. Exiting.");
        return;
    }

    console.log(`\x1b[32m%s\x1b[0m`, `Found ${pdfFiles.length} PDF file(s). Processing sequentially...\n`);

    const separator = "=".repeat(process.stdout.columns || 80);

    for (let i = 0; i < pdfFiles.length; i++) {
        const filePath = pdfFiles[i];
        console.log(separator);
        console.log(`\x1b[1mProcessing file ${i + 1} of ${pdfFiles.length}:\x1b[0m \x1b[35m${filePath}\x1b[0m`);
        
        process.stdout.write("Generating summary... ");
        const summary = await summarizePdf(ai, filePath);
        process.stdout.write("\x1b[32mDone.\x1b[0m\n\n");
        
        console.log("\x1b[4mSummary:\x1b[0m");
        console.log(summary);
        console.log("");
    }

    console.log(separator);
    console.log("\x1b[32m%s\x1b[0m", "All files have been processed successfully.");
}

// Execute the main function
main().catch(error => {
    console.error("\x1b[31m%s\x1b[0m", "An unexpected fatal error occurred:");
    console.error(error);
    process.exit(1);
});
