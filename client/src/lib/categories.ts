// Shared category metadata for the quiz and live-play flows.
//
// Single source of truth for the per-category label and brand/logo color so the
// solo quiz, the Play landing, and any future surface stay in sync.

import type { CategoryType } from '../types/quiz';
import type { TranslationKey } from '../i18n/translations';
import { getSubject, categoriesForSubject } from './subjects';
import { isRetiredTopic } from '../../../shared/retired-content';

export interface CategoryOption {
  value: CategoryType;
  label: string;
  /** Brand / programming-language logo color. */
  color: string;
}

/**
 * Translation key for a category's display name. The registry's `label` field
 * is the fallback; user-visible surfaces should render
 * `t(categoryLabelKey(cat))`, so the copy lives in translations.ts (same
 * pattern as subjectNameKey in subjects.ts).
 */
export const categoryLabelKey = (cat: string): TranslationKey => `category.${cat}` as TranslationKey;

export const CATEGORY_OPTIONS: CategoryOption[] = [
  { value: 'html', label: 'HTML', color: '#e34c26' },
  { value: 'css', label: 'CSS', color: '#264de4' },
  { value: 'javascript', label: 'JavaScript', color: '#f7df1e' },
  { value: 'typescript', label: 'TypeScript', color: '#3178c6' },
  { value: 'react', label: 'React', color: '#61dafb' },
  { value: 'nextjs', label: 'Next.js', color: '#0b7285' },
  { value: 'nodejs', label: 'Node.js', color: '#339933' },
  { value: 'git', label: 'Git', color: '#f05032' },
  { value: 'dsa', label: 'DSA', color: '#6741d9' },
  { value: 'dsa-advanced', label: 'DSA Advanced', color: '#5b3ab5' },
  { value: 'algorithms', label: 'Algorithms', color: '#ae3ec9' },
  { value: 'abbreviations', label: 'Abbreviations', color: '#0ea5e9' },
  { value: 'general', label: 'General', color: '#14b8a6' },
  { value: 'ai', label: 'AI & LLMs', color: '#7c3aed' },
  { value: 'cool-stuff', label: 'Cool Stuff', color: '#f97316' },
  { value: 'databases', label: 'Databases', color: '#336791' },
  { value: 'system-design', label: 'System Design', color: '#e8590c' },
  { value: 'testing', label: 'Testing', color: '#15803d' },
  { value: 'devops', label: 'DevOps & Cloud', color: '#2496ed' },
  { value: 'security', label: 'Security', color: '#b02a37' },
  { value: 'dev-world', label: 'Dev World', color: '#8b5cf6' },
  { value: 'code-snippets', label: 'Code Snippets', color: '#ec4899' },
];

export const CATEGORY_LOOKUP = new Map(CATEGORY_OPTIONS.map((c) => [c.value, c]));

// Casual/fun categories that belong in the social Play mode only — they are
// hidden from the solo Quiz picker and have no Learn path.
export const PLAY_ONLY_CATEGORIES: CategoryType[] = ['cool-stuff'];

// Text colour for content sitting on a fill whose hex is known in code: a
// category's brand hex, the checkpoint gold, a dev-tool score colour. Computed
// from WCAG relative luminance instead of a hand-kept allowlist, which drifted
// and failed the 4.5:1 contrast bar (e.g. white on Node green #339933 = 3.66:1).
// The dark choice is the ocean ink #0b141b, the dark theme's
// --brand-on-accent; it clears 4.5:1 on fills where the old #1a1a1a did not
// (HTML's #e34c26: 4.71:1, up from 4.42:1). A mid-tone fill that neither white
// nor the ink reaches 4.5:1 on gets black, which always does.
const ON_COLOR_INK = '#0b141b';
const onColorTextCache = new Map<string, string>();
function relativeLuminance(hex: string): number {
  const h = hex.replace('#', '');
  const full = h.length === 3 ? h.split('').map((c) => c + c).join('') : h;
  const chan = (i: number) => {
    const v = parseInt(full.slice(i, i + 2), 16) / 255;
    return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
  };
  return 0.2126 * chan(0) + 0.7152 * chan(2) + 0.0722 * chan(4);
}
export function contrastRatio(a: string, b: string): number {
  const la = relativeLuminance(a);
  const lb = relativeLuminance(b);
  return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05);
}
export function textOnColor(hex: string): string {
  const cached = onColorTextCache.get(hex);
  if (cached) return cached;
  const white = contrastRatio(hex, '#ffffff');
  const ink = contrastRatio(hex, ON_COLOR_INK);
  const best = white >= ink ? '#fff' : ON_COLOR_INK;
  const result = Math.max(white, ink) >= 4.5 ? best : '#000';
  onColorTextCache.set(hex, result);
  return result;
}
// The hover filter for a fill that carries textOnColor() text: darken it
// under white text and lighten it under dark text, so the label never reads
// worse on hover than at rest (a uniform brightness(0.92) took HTML orange's
// ink from 4.71:1 to 4.08:1).
export const hoverFilterOn = (hex: string): string =>
  textOnColor(hex) === '#fff' ? 'brightness(0.92)' : 'brightness(1.08)';
export const onCategoryColorText = (cat: string) => textOnColor(getCategoryHexColor(cat));
export const getCategoryHexColor = (category: string) =>
  CATEGORY_LOOKUP.get(category as CategoryType)?.color || '#666';
export const getCategoryLabel = (category: string) =>
  CATEGORY_LOOKUP.get(category as CategoryType)?.label || category;

// The categories the current user is allowed to see/pick. Play-only categories
// (Cool Stuff) appear only when the caller opts in — the Play landing does,
// the solo Quiz picker doesn't.
export const visibleCategoryOptionsFor = (
  email?: string | null,
  opts: { includePlayOnly?: boolean } = {},
): CategoryOption[] => {
  // Scope to the subject's categories: the option list also names categories
  // that are not offered as quiz topics.
  const inSubject = new Set<string>(categoriesForSubject(getSubject()));
  // A retired section keeps its category — history and scope checks depend on
  // it — but it is never offered as something to choose. The label and colour
  // lookups below still resolve it, so an old attempt still renders with its
  // own name rather than as a blank.
  const scoped = CATEGORY_OPTIONS.filter((c) => inSubject.has(c.value) && !isRetiredTopic(c.value));
  // No category is private to an account today; the server decides that, and
  // no address is compared here, so none ships in the bundle.
  void email;
  return opts.includePlayOnly ? scoped : scoped.filter((c) => !PLAY_ONLY_CATEGORIES.includes(c.value));
};
