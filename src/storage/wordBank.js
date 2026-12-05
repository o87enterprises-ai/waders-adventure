import { TIER_WORDS } from '../game/words.js';

const KEY = 'waders_word_bank';
const DEFAULT_WORDS = [
  'cat', 'hat', 'bat', 'rat', 'sat',
  'dog', 'log', 'fog', 'hog',
  'sun', 'run', 'fun', 'bun',
  'pig', 'big', 'dig', 'wig',
  'bed', 'red', 'bug', 'rug', 'hug', 'top', 'hop', 'mop'
];
// Homework lists smaller than this are topped up with defaults so every level stays playable.
const MIN_WORDS = 8;

function stored() {
  try {
    const arr = JSON.parse(localStorage.getItem(KEY));
    return Array.isArray(arr) ? arr : [];
  } catch {
    return [];
  }
}

export function getWordBank() {
  const custom = stored();
  if (!custom.length) return [...DEFAULT_WORDS];
  if (custom.length >= MIN_WORDS) return custom;
  return [...new Set([...custom, ...DEFAULT_WORDS])];
}

export function customWordCount() {
  return stored().length;
}

export function setWordBank(words) {
  try { localStorage.setItem(KEY, JSON.stringify(words)); } catch { /* ignore */ }
}

export function clearWordBank() {
  try { localStorage.removeItem(KEY); } catch { /* ignore */ }
}

// Tier 1 uses the word bank. Higher tiers use longer built-in words, with some
// homework words mixed back in so they keep getting practised.
export function randomWord(exclude = [], tier = 1) {
  const review = tier > 1 && stored().length > 0 && Math.random() < 0.25;
  const all = tier > 1 && !review ? Object.keys(TIER_WORDS[tier]) : getWordBank();
  const bank = all.filter((w) => !exclude.includes(w));
  const pool = bank.length ? bank : all;
  return pool[Math.floor(Math.random() * pool.length)];
}
