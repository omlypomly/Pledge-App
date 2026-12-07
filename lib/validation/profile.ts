import type { Errors } from "./challenge";

const RESERVED = new Set(["admin", "pledge", "support", "help", "root", "system", "moderator", "null", "undefined"]);

export function validateDisplayName(name: string): string | null {
  const n = name.trim();
  if (n.length < 2) return "Your name needs at least 2 characters.";
  if (n.length > 40) return "Your name can't be longer than 40 characters.";
  if (!/^[\p{L}][\p{L}\p{M} .'-]*$/u.test(n)) return "Use letters, spaces, apostrophes or hyphens only.";
  if (/(.)\1{3,}/u.test(n)) return "That doesn't look like a real name.";
  return null;
}

export function validateUsername(username: string): string | null {
  const u = username.trim().toLowerCase();
  if (u.length < 3) return "Your username needs at least 3 characters.";
  if (u.length > 20) return "Your username can't be longer than 20 characters.";
  if (!/^[a-z0-9_]+$/.test(u)) return "Use lowercase letters, numbers and underscores only.";
  if (!/[a-z]/.test(u)) return "Include at least one letter.";
  if (RESERVED.has(u)) return "That username isn't available.";
  return null;
}

export function validateBio(bio: string): string | null {
  return bio.trim().length > 160 ? "Your bio can't be longer than 160 characters." : null;
}

export function validateOnboarding(input: {
  displayName: string;
  username: string;
  isAdult: boolean;
  acceptsTerms: boolean;
}): Errors {
  const e: Errors = {};
  const name = validateDisplayName(input.displayName);
  if (name) e.displayName = name;
  const username = validateUsername(input.username);
  if (username) e.username = username;
  if (!input.isAdult) e.isAdult = "You need to be 18 or older to put money on a challenge.";
  if (!input.acceptsTerms) e.acceptsTerms = "Agree to the terms to continue.";
  return e;
}
