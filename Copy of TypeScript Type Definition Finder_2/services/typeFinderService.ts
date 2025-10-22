
import { MAPPINGS } from '../constants/typeMappings';

const { typesMap, simpleMap } = MAPPINGS;

// Memoize sorted keys for performance
const sortedSimpleMapKeys = Object.keys(simpleMap).sort((a, b) => b.length - a.length);

const escapeRegExp = (string: string): string => {
  return string.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); // $& means the whole matched string
};

export const findTypePackage = (filename: string): string | null => {
  if (!filename || !filename.trim()) {
    return null;
  }

  // 1. Check complex regex-based typesMap first
  for (const key in typesMap) {
    const rule = typesMap[key as keyof typeof typesMap];
    if (rule.match) {
        try {
            const regex = new RegExp(rule.match, 'i'); // case-insensitive
            // FIX: Use 'in' operator as a type guard to ensure 'types' property exists before accessing it.
            // The original code `rule.types` caused a TypeScript error because some objects in `typesMap` (like "References") do not have a `types` property.
            if (regex.test(filename) && 'types' in rule && rule.types && rule.types.length > 0) {
              return `@types/${rule.types[0]}`;
            }
        } catch (e) {
            console.error(`Invalid regex for ${key}: ${rule.match}`, e);
        }
    }
  }

  // 2. Check simpleMap if no regex matched
  // Sort keys by length descending to match more specific names first (e.g., 'jquery-ui' before 'jquery')
  for (const key of sortedSimpleMapKeys) {
    const pattern = new RegExp(`(^|[^a-zA-Z0-9])${escapeRegExp(key)}([^a-zA-Z0-9]|$)`, 'i');
    if (pattern.test(filename)) {
        return `@types/${simpleMap[key as keyof typeof simpleMap]}`;
    }
  }

  return null;
};
