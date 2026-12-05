export const CATEGORIES = ['General', 'Testing', 'Development', 'Infrastructure', 'Research', 'Other'] as const;
export const PAGE_SIZE = 10;
export const LIMITS = { name: 150, category: 80, description: 2000, metadataBytes: 4096, bodyBytes: 16384, maxRecords: 500 } as const;
export const APP = { name: 'DataDeck', tagline: 'Your data. Persisted. Accessible. Verified.' } as const;
