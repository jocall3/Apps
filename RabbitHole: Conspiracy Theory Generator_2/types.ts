
export interface Theory {
  headline: string;
  summary: string;
}

export enum EvidenceType {
  DOCUMENT = 'DOCUMENT',
  IMAGE = 'IMAGE',
  EXPERT_ANALYSIS = 'EXPERT_ANALYSIS',
  AUDIO_LOG = 'AUDIO_LOG',
}

export interface BaseEvidence {
  type: EvidenceType;
  title: string;
}

export interface DocumentEvidence extends BaseEvidence {
  type: EvidenceType.DOCUMENT;
  content: string;
  agency: string;
}

export interface ImageEvidence extends BaseEvidence {
  type: EvidenceType.IMAGE;
  imageUrl: string;
  caption: string;
}

export interface Expert {
  name: string;
  title: string;
  quote: string;
}

export interface ExpertEvidence extends BaseEvidence {
  type: EvidenceType.EXPERT_ANALYSIS;
  expert: Expert;
}

export interface AudioLogEvidence extends BaseEvidence {
  type: EvidenceType.AUDIO_LOG;
  transcript: string;
}

export type Evidence = DocumentEvidence | ImageEvidence | ExpertEvidence | AudioLogEvidence;
