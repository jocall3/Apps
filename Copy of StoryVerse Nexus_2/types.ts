export type ActionType = 'PROPOSE' | 'CHALLENGE' | 'REFINE' | 'DIRECTIVE';
export type ClaimStatus = 'proposed' | 'accepted' | 'contested' | 'deprecated';
export type RelationshipType = 'supports' | 'refutes';

export interface Relationship {
    type: RelationshipType;
    targetId: string;
}

export interface Claim {
    id: string;
    parentId: string | null;
    author: string;
    authorColor: string;
    content: string;
    status: ClaimStatus;
    relationships: Relationship[];
}

export interface ThesisSection {
    id: string;
    title: string;
    claimIds: string[];
}

export interface Thesis {
    title: string;
    claims: Record<string, Claim>;
    sections: Record<string, ThesisSection>;
}

export interface Action {
    id: string;
    author: string;
    authorColor: string;
    type: ActionType;
    targetId: string; // ID of the claim being acted upon
    payload: string;   // The content of the new claim or refinement
    sectionId?: string; // Optional section to file a PROPOSE under
}

export interface Echo {
    id: string;
    name: string;
    personality: string;
    color: string;
}

// For the graph visualization
export interface GraphNode {
    id: string;
    content: string;
    author: string;
    authorColor: string;
    status: ClaimStatus;
}

export interface GraphLink {
    source: string;
    target: string;
    type: RelationshipType;
}
