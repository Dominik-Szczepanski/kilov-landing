import { en } from './en';
import { pl, type Copy } from './pl';

export type Locale = 'pl' | 'en';

/** Keeps short Polish words ("i", "w", "z"…) and "7 dni" with the word that follows. */
function bindShortWords<T>(value: T): T {
  if (typeof value === 'string') {
    return value.replace(/(?<=^|[\s(„])([aiouwz]|\d+) (?=\S)/gi, '$1\u00a0') as T;
  }
  if (Array.isArray(value)) return value.map(bindShortWords) as T;
  if (value && typeof value === 'object') {
    return Object.fromEntries(Object.entries(value).map(([key, item]) => [key, bindShortWords(item)])) as T;
  }
  return value;
}

export const COPY: Record<Locale, Copy> = { pl: bindShortWords(pl), en };
