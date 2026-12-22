/**
 * Cheap checks that catch keyboard mashing and filler before anything is saved.
 * They run in the browser for instant feedback and again on the server.
 * They don't judge whether a goal is sensible; the AI check does that.
 */

const KEYBOARD_RUNS = ["qwert", "werty", "asdf", "sdfg", "dfgh", "fghj", "ghjk", "hjkl", "zxcv", "xcvb", "cvbn", "vbnm", "yuiop", "uiop"];
const FILLER = new Set(["test", "testing", "asdf", "lorem", "ipsum", "blah", "idk", "aaa", "xxx", "abc", "na", "n/a", "none", "stuff", "thing", "things", "something", "hello", "hi"]);

function words(text: string) {
  return text.toLowerCase().match(/[a-zÀ-ɏ']+/g) ?? [];
}

function looksLikeAWord(word: string) {
  if (word.length <= 2) return true;
  if (!/[aeiouy]/.test(word)) return false; // no vowels at all
  if (/[^aeiouy]{5,}/.test(word)) return false; // 5+ consonants in a row
  if (/(.)\1{2,}/.test(word)) return false; // the same letter 3+ times in a row
  if (KEYBOARD_RUNS.some((run) => word.includes(run))) return false;
  return true;
}

/** Returns a message explaining what's wrong, or null when the text reads like real words. */
export function gibberishReason(text: string): string | null {
  const trimmed = text.trim();
  const w = words(trimmed);
  if (w.length === 0) return "Use words, not just numbers or symbols.";

  const letters = trimmed.replace(/[^a-zA-ZÀ-ɏ]/g, "").length;
  if (letters / Math.max(trimmed.replace(/\s/g, "").length, 1) < 0.6) {
    return "Use mostly words, not numbers or symbols.";
  }

  const bad = w.filter((word) => !looksLikeAWord(word));
  if (bad.length > 0 && bad.length / w.length >= 0.34) {
    return `"${bad[0]}" doesn't look like a real word.`;
  }

  if (w.every((word) => FILLER.has(word))) return "Describe your actual goal instead of placeholder text.";

  const unique = new Set(w);
  if (w.length >= 4 && unique.size / w.length < 0.4) return "Try not to repeat the same words.";

  return null;
}

export function lengthReason(text: string, label: string, min: number, max: number): string | null {
  const n = text.trim().length;
  if (n < min) return `${label} needs at least ${min} characters.`;
  if (n > max) return `${label} can't be longer than ${max} characters.`;
  return null;
}

export function wordCountReason(text: string, label: string, min: number): string | null {
  return words(text).length < min ? `${label} needs at least ${min} words.` : null;
}
