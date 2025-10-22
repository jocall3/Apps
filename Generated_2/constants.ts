export const CHROME_VIEW_IDS = ['features-list'] as const;

export const FEATURE_CATEGORIES = ['Core', 'AI Tools', 'Frontend', 'Testing', 'Database', 'Productivity', 'Git', 'Deployment', 'Security', 'Workflow'] as const;

export type SlotCategory = typeof FEATURE_CATEGORIES[number];

export const SLOTS: SlotCategory[] = ['Core', 'AI Tools', 'Frontend', 'Testing', 'Database', 'Productivity'];
