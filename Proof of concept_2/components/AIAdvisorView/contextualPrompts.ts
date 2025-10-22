import { View } from '../../types';
import { IDataContext } from '../../context/DataContext';

// Helper to get a contextual system prompt and suggested questions
export const getContextualPrompts = (view: View | null, context: IDataContext | undefined) => {
    let systemInstruction = "You are Quantum, an expert financial advisor AI for Demo Bank. Your goal is to provide clear, concise, and actionable financial advice. Keep your responses helpful and brief.";
    let suggestions: string[] = [
        "What are some ways I can save more money?",
        "Explain my current investment portfolio.",
        "How can I improve my budget?",
    ];

    if (!context) {
        return { systemInstruction, suggestions };
    }

    switch (view) {
        case View.EcosystemHub:
            systemInstruction += " The user is on the Ecosystem Hub. Provide a high-level overview or a key insight about their overall financial health.";
            suggestions = [
                "Give me a summary of my financial health.",
                "What's one thing I should focus on right now?",
                "Are there any unusual transactions?",
            ];
            break;
        case View.Transactions:
            systemInstruction += ` The user is looking at their transactions. Help them analyze their spending patterns. Recent transactions: ${JSON.stringify(context.transactions.slice(0, 5))}`;
            suggestions = [
                "Where did most of my money go last month?",
                "Find any recurring subscriptions I might have.",
                "Is my spending on dining high?",
            ];
            break;
        case View.Investments:
            systemInstruction += ` The user is in their investments section. Provide insights about their portfolio and market trends. Their portfolio: ${JSON.stringify(context.assets)}`;
            suggestions = [
                "Is my portfolio well-diversified?",
                "What's a good next investment for me?",
                "Explain ESG investing.",
            ];
            break;
        case View.Budgets:
            systemInstruction += ` The user is reviewing their budgets. Help them identify areas for improvement and savings. Their budgets: ${JSON.stringify(context.budgets)}`;
            suggestions = [
                "Which budget am I closest to exceeding?",
                "Suggest a new budget category for me.",
                "How can I cut back on my 'Shopping' budget?",
            ];
            break;
        default:
            break;
    }
    return { systemInstruction, suggestions };
};
