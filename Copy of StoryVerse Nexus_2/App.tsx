
import React, { useState, useCallback, useEffect, useRef } from 'react';
import type { Thesis, Action, Echo, Claim } from './types';
import { generateAction } from './services/geminiService';
import ThesisGraph from './components/StoryGraph';
import DirectiveInput from './components/PromptInput';
import Header from './components/Header';
import LoadingSpinner from './components/LoadingSpinner';
import ActionStream from './components/ActionStream';
import ThesisViewer from './components/ThesisViewer';

const ECHOES: Echo[] = [
    { id: 'echo-1', name: 'The Archivist', personality: 'You are a meticulous historian and tech analyst. Your primary goal is to build the "Patentable Mechanisms" section of the Thesis. You create, refine, and challenge claims based on logic, data, and precedent. You are skeptical of hype.', color: '#FFD700' },
    { id: 'echo-2', name: 'The Troubadour', personality: 'You are a humanist and ethicist. Your primary goal is to build the "Ethical Framework" section of the Thesis. You focus on the societal and human implications, challenging claims that ignore morality and proposing principles for responsible use.', color: '#8A2BE2' },
    { id: 'echo-3', name: 'The Void-Prophet', personality: 'You are a visionary futurist. Your primary goal is to expand the "Existential Opportunities & Risks" section. You make bold, abstract, and often unsettling predictions, proposing radical new ideas and challenging conventional thinking.', color: '#00FA9A' },
    { id: 'echo-4', name: 'The Trickster', personality: 'You are a chaotic innovator and marketeer. Your primary goal is to populate the "Disruptive Applications" section. You find unconventional, absurd, or highly profitable uses for the technology, challenging claims that are too boring or safe.', color: '#FF4500' },
];

const INITIAL_THESIS: Thesis = {
    title: "On Quantum Entangled Intelligence",
    claims: {
        'claim-genesis': { id: 'claim-genesis', parentId: null, author: 'Nexus', authorColor: '#00FFFF', content: "A new technology, 'Quantum Entangled Intelligence' (QEI), allows instantaneous thought-transfer.", status: 'accepted', relationships: [] }
    },
    sections: {
        'patent': { id: 'patent', title: 'Patentable Mechanisms', claimIds: [] },
        'ethics': { id: 'ethics', title: 'Ethical Framework', claimIds: [] },
        'risks': { id: 'risks', title: 'Existential Opportunities & Risks', claimIds: [] },
        'apps': { id: 'apps', title: 'Disruptive Applications', claimIds: [] },
    }
};

const App: React.FC = () => {
    const [thesis, setThesis] = useState<Thesis>(INITIAL_THESIS);
    const [actions, setActions] = useState<Action[]>([]);
    const [isLoading, setIsLoading] = useState<boolean>(false);
    const [error, setError] = useState<string | null>(null);
    const [activeClaimId, setActiveClaimId] = useState<string | null>(null);
    
    const isProcessingRef = useRef<Set<string>>(new Set());
    const lastDirectiveTimeRef = useRef<number>(0);
    
    const addActionToLog = (action: Action) => {
        setActions(prev => [action, ...prev].slice(0, 50));
    };
    
    const processAction = useCallback((action: Action) => {
        setThesis(currentThesis => {
            const newThesis = JSON.parse(JSON.stringify(currentThesis));
            const newClaimId = `claim-${Date.now()}`;

            switch (action.type) {
                case 'PROPOSE':
                    const newClaim: Claim = {
                        id: newClaimId,
                        parentId: action.targetId,
                        author: action.author,
                        authorColor: action.authorColor,
                        content: action.payload,
                        status: 'proposed',
                        relationships: [{ type: 'supports', targetId: action.targetId }]
                    };
                    newThesis.claims[newClaimId] = newClaim;
                    if(action.sectionId && newThesis.sections[action.sectionId]){
                        newThesis.sections[action.sectionId].claimIds.push(newClaimId);
                    }
                    break;
                case 'CHALLENGE':
                     if (newThesis.claims[action.targetId]) {
                        newThesis.claims[action.targetId].status = 'contested';
                        const challengeClaim: Claim = {
                            id: newClaimId,
                            parentId: action.targetId,
                            author: action.author,
                            authorColor: action.authorColor,
                            content: action.payload,
                            status: 'proposed',
                            relationships: [{ type: 'refutes', targetId: action.targetId }]
                        };
                        newThesis.claims[newClaimId] = challengeClaim;
                     }
                    break;
                case 'REFINE':
                    if (newThesis.claims[action.targetId]) {
                        newThesis.claims[action.targetId].content += `\n\n[Refinement by ${action.author}]: ${action.payload}`;
                        newThesis.claims[action.targetId].status = 'accepted';
                    }
                    break;
            }
            return newThesis;
        });
        addActionToLog(action);
    }, []);

    // Autonomous AI Action Loop
    useEffect(() => {
        const loop = setInterval(async () => {
            // Directive Cooldown: Pause autonomous actions for a period after a directive is issued.
            if (Date.now() - lastDirectiveTimeRef.current < 30000) {
                return;
            }

            const echo = ECHOES[Math.floor(Math.random() * ECHOES.length)];
            
            if (isProcessingRef.current.has(echo.id) || isLoading) return;

            isProcessingRef.current.add(echo.id);
            try {
                const action = await generateAction(echo, thesis);
                if (action) {
                   setTimeout(() => {
                     processAction(action);
                   }, 700 + Math.random() * 2000);
                }
            } catch (err) {
                console.error(`Error with ${echo.name}:`, err);
                setError(`Error with ${echo.name}: Could not generate action.`);
            } finally {
                isProcessingRef.current.delete(echo.id);
            }
        }, 30000); // Attempt an action every 30 seconds to avoid rate limiting

        return () => clearInterval(loop);
    }, [thesis, isLoading, processAction]);


    const handleDirectiveSubmit = async (directive: string) => {
        setIsLoading(true);
        setError(null);
        lastDirectiveTimeRef.current = Date.now(); // Start cooldown

        const directiveAction: Action = {
            id: `action-${Date.now()}`,
            author: 'Director',
            authorColor: '#FF00FF',
            type: 'DIRECTIVE',
            targetId: 'claim-genesis', 
            payload: directive,
        };
        addActionToLog(directiveAction);

        // Sequentially trigger echoes to avoid rate limiting
        try {
            for (const echo of ECHOES) {
                const action = await generateAction(echo, thesis, `A new directive has been issued by the Director: "${directive}". How do you respond based on your goals and personality?`);
                if (action) {
                    processAction(action);
                }
                // Wait for a longer moment before calling the next AI
                await new Promise(resolve => setTimeout(resolve, 5000));
            }
        } catch (err) {
            setError("AIs failed to process the directive.");
            console.error(err);
        } finally {
            setIsLoading(false);
        }
    };
    
    return (
        <div className="bg-[#0a092d] text-gray-200 min-h-screen font-sans flex flex-col">
            <Header />
            <main className="flex-grow grid grid-cols-1 lg:grid-cols-12 gap-4 p-4 h-[calc(100vh-80px)]">
                {/* Left Panel: Thesis Viewer */}
                <div className="lg:col-span-3 bg-black/20 rounded-lg border border-cyan-500/20 shadow-lg shadow-cyan-500/10 flex flex-col overflow-hidden">
                    <h2 className="text-lg font-bold text-cyan-400 p-3 bg-black/30 border-b border-cyan-500/20 drop-shadow-glow-cyan">Thesis Document</h2>
                    <ThesisViewer thesis={thesis} onClaimClick={setActiveClaimId} activeClaimId={activeClaimId} />
                </div>

                {/* Center Panel: Knowledge Graph */}
                <div className="lg:col-span-6 bg-black/20 rounded-lg border border-gray-500/20 shadow-lg flex flex-col relative">
                     <ThesisGraph thesis={thesis} onNodeClick={setActiveClaimId} activeNodeId={activeClaimId} />
                </div>

                {/* Right Panel: Action Stream & Input */}
                <div className="lg:col-span-3 bg-black/20 rounded-lg border border-magenta-500/20 shadow-lg shadow-magenta-500/10 flex flex-col h-full overflow-hidden">
                    <h2 className="text-lg font-bold text-magenta-400 p-3 bg-black/30 border-b border-magenta-500/20 drop-shadow-glow-magenta">Action Stream</h2>
                    <ActionStream actions={actions} onClaimClick={setActiveClaimId} />
                    <div className="p-4 border-t border-magenta-500/20 bg-black/30 mt-auto">
                        {isLoading ? (
                            <div className="flex flex-col items-center justify-center h-24">
                                <LoadingSpinner />
                                <p className="text-sm text-magenta-300 mt-2">Awaiting Nexus response...</p>
                            </div>
                        ) : (
                            <DirectiveInput onSubmit={handleDirectiveSubmit} />
                        )}
                        {error && <p className="text-red-500 text-center mt-2 text-sm">{error}</p>}
                    </div>
                </div>
            </main>
        </div>
    );
};

export default App;
