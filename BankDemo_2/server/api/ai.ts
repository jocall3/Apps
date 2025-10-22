import { Router } from 'express';
import { Database } from 'sqlite3';
import { GoogleGenAI, Chat, Type, Modality } from "@google/genai";
import type { Transaction, DetectedSubscription, BudgetCategory } from '../../../types';

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY as string });
const chatSessions: { [key: string]: Chat } = {}; // In-memory session store

export default (db: Database) => {
    const router = Router();

    router.post('/chat', async (req, res) => {
        const { message, history = [], sessionId = 'default' } = req.body;
        
        if (!chatSessions[sessionId]) {
            console.log(`Creating new chat session: ${sessionId}`);
            chatSessions[sessionId] = ai.chats.create({
                model: 'gemini-2.5-flash',
                config: { systemInstruction: "You are Quantum, an advanced AI financial advisor for Demo Bank. Be helpful, professional, and concise." },
                history: history.map((m: any) => ({
                    role: m.role,
                    parts: [{ text: m.parts[0].text }]
                }))
            });
        }
        
        try {
            const result = await chatSessions[sessionId].sendMessage({ message });
            res.json({ text: result.text });
        } catch (error: any) {
            console.error("AI Chat Error:", error);
            res.status(500).json({ error: error.message });
        }
    });

    router.post('/transaction-insight', async (req, res) => {
        const { type } = req.body;

        db.all("SELECT * FROM transactions ORDER BY date DESC LIMIT 20", async (err, rows: Transaction[]) => {
            if (err) {
                return res.status(500).json({ error: err.message });
            }

            const transactionSummary = rows.map(t => `${t.date} - ${t.description}: $${t.amount.toFixed(2)} (${t.type})`).join('\n');
            let prompt = '';
            let responseSchema: any = { type: Type.OBJECT, properties: { text: { type: Type.STRING } } };
            let isTextOnly = true;

            switch(type) {
                case 'subscriptions':
                    prompt = "Analyze these transactions to find potential recurring subscriptions. Look for repeated payments to the same merchant around the same time each month.";
                    responseSchema = { type: Type.OBJECT, properties: { subscriptions: { type: Type.ARRAY, items: { type: Type.OBJECT, properties: { name: { type: Type.STRING }, estimatedAmount: { type: Type.NUMBER }, lastCharged: { type: Type.STRING } } } } } };
                    isTextOnly = false;
                    break;
                case 'anomaly':
                    prompt = "Analyze these transactions and identify one transaction that seems most unusual or out of place. Briefly explain why.";
                    break;
                case 'tax':
                    prompt = "Scan these transactions and identify one potential tax-deductible expense. Explain your reasoning.";
                    break;
                case 'savings':
                    prompt = "Based on spending patterns, suggest one specific and actionable way to save money.";
                    break;
                default:
                    return res.status(400).json({ error: 'Invalid insight type' });
            }

            const fullPrompt = `${prompt}\n\nHere are the most recent transactions for context:\n${transactionSummary}`;
            
            try {
                const config: any = isTextOnly ? {} : { responseMimeType: "application/json", responseSchema };

                const response = await ai.models.generateContent({
                    model: 'gemini-2.5-flash',
                    contents: fullPrompt,
                    config,
                });

                const result = isTextOnly ? { text: response.text } : JSON.parse(response.text);
                res.json(result);
            } catch (error: any) {
                 console.error(`AI Insight Error (${type}):`, error)
                 res.status(500).json({ error: error.message });
            }
        });
    });
    
    router.post('/budget-insight', async (req, res) => {
        const { budgets } = req.body as { budgets: BudgetCategory[] };
        const budgetSummary = budgets.map(b => `${b.name}: $${b.spent.toFixed(0)} spent of $${b.limit}`).join(', ');
        const prompt = `Based on this budget data (${budgetSummary}), provide one key insight or piece of advice for the user. Be concise and encouraging.`;
        try {
            const response = await ai.models.generateContent({ model: 'gemini-2.5-flash', contents: prompt });
            res.json({ text: response.text });
        } catch (error: any) {
            res.status(500).json({ error: error.message });
        }
    });

    router.post('/card-customization', async (req, res) => {
        const { base64Data, mimeType, prompt } = req.body;
         try {
            const response = await ai.models.generateContent({
                model: 'gemini-2.5-flash-image',
                contents: { parts: [{ inlineData: { data: base64Data, mimeType: mimeType } }, { text: prompt }] },
                config: { responseModalities: [Modality.IMAGE, Modality.TEXT] },
            });

            const imagePart = response.candidates?.[0]?.content?.parts.find(part => part.inlineData);
            if (imagePart?.inlineData) {
                res.json({
                    mimeType: imagePart.inlineData.mimeType,
                    data: imagePart.inlineData.data,
                });
            } else { 
                res.status(500).json({ error: "The AI didn't return an image. Try a different prompt." });
            }
        } catch (err: any) {
            res.status(500).json({ error: "Sorry, I couldn't edit the image. Please try again." });
        }
    });


    // Add weaver and other AI endpoints
    router.post('/weaver/pitch', async (req, res) => {
        const { businessPlan } = req.body;
        try {
            const response = await ai.models.generateContent({
                model: 'gemini-2.5-flash',
                contents: `Analyze this business plan and provide brief initial feedback (2-3 sentences) and 3 insightful follow-up questions for the founder. Plan: "${businessPlan}"`,
                config: { responseMimeType: "application/json", responseSchema: { type: Type.OBJECT, properties: { feedback: { type: Type.STRING }, questions: { type: Type.ARRAY, items: { type: Type.OBJECT, properties: { id: {type: Type.STRING}, question: { type: Type.STRING }, category: { type: Type.STRING } } } } } } }
            });
            res.json(JSON.parse(response.text));
        } catch (error: any) {
            res.status(500).json({ error: error.message });
        }
    });

    router.post('/weaver/finalize', async (req, res) => {
         const { businessPlan } = req.body;
        try {
            const response = await ai.models.generateContent({
                model: 'gemini-2.5-flash',
                contents: `This business plan has been approved. Determine a seed funding amount (between $50k-$250k) and create a 4-step coaching plan. Plan: "${businessPlan}"`,
                config: { responseMimeType: "application/json", responseSchema: { type: Type.OBJECT, properties: { loanAmount: { type: Type.NUMBER }, coachingPlan: { type: Type.OBJECT, properties: { title: { type: Type.STRING }, summary: { type: Type.STRING }, steps: { type: Type.ARRAY, items: { type: Type.OBJECT, properties: { title: { type: Type.STRING }, description: { type: Type.STRING }, timeline: { type: Type.STRING } } } } } } } } }
            });
            res.json(JSON.parse(response.text));
        } catch (error: any) {
            res.status(500).json({ error: error.message });
        }
    });


    return router;
};
