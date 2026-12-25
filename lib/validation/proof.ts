export const PROOF_TYPES = ["PHOTO_UPLOAD", "VIDEO_UPLOAD", "STRAVA", "APPLE_HEALTH", "GOOGLE_FIT", "BANK_STATEMENT", "CUSTOM"] as const;
export const PROOF_FILES_MAX = 5;
export const PROOF_NOTES_MAX = 500;

/** The UploadThing app this site uploads to, read from its token. */
function uploadAppId(): string | null {
  try {
    const token = JSON.parse(Buffer.from(process.env.UPLOADTHING_TOKEN ?? "", "base64").toString());
    return typeof token.appId === "string" ? token.appId.toLowerCase() : null;
  } catch {
    return null;
  }
}

/**
 * Whether a link points at a file uploaded through this site. The server downloads
 * proof links and other people open them, so nothing else is allowed.
 */
export function isOwnUpload(value: unknown): value is string {
  if (typeof value !== "string" || value.length > 500 || !URL.canParse(value)) return false;
  const url = new URL(value);
  if (url.protocol !== "https:" || url.port || url.username || url.password) return false;
  const appId = uploadAppId();
  return appId !== null && url.hostname === `${appId}.ufs.sh` && /^\/f\/[\w-]+(\.\w+)?$/.test(url.pathname);
}

/** Returns what's wrong with a check-in, or null when it's fine. */
export function proofProblem(input: { proofUrls: unknown; proofType: unknown; notes?: unknown }): string | null {
  if (!Array.isArray(input.proofUrls) || input.proofUrls.length === 0) return "Add at least one proof file.";
  if (input.proofUrls.length > PROOF_FILES_MAX) return `Add ${PROOF_FILES_MAX} files or fewer.`;
  if (!input.proofUrls.every(isOwnUpload)) return "Upload your proof here instead of linking to it.";
  if (!PROOF_TYPES.includes(input.proofType as never)) return "Pick a proof type.";
  if (input.notes !== undefined && (typeof input.notes !== "string" || input.notes.length > PROOF_NOTES_MAX)) {
    return `Keep your notes under ${PROOF_NOTES_MAX} characters.`;
  }
  return null;
}
