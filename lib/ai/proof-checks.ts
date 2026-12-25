import { createHash } from "node:crypto";
import exifr from "exifr";

const MAX_BYTES = 15 * 1024 * 1024;
const FETCH_TIMEOUT_MS = 10_000;

export interface ProofImageFacts {
  url: string;
  /** SHA-256 of the file. Catches the exact same file being uploaded again, not edited copies. */
  sha256: string | null;
  /** When the camera says the photo was taken, if the file still has that data. */
  takenAt: Date | null;
}

async function fetchImage(url: string): Promise<Buffer | null> {
  try {
    const res = await fetch(url, { redirect: "error", signal: AbortSignal.timeout(FETCH_TIMEOUT_MS) });
    if (!res.ok) return null;
    const length = Number(res.headers.get("content-length") ?? 0);
    if (length > MAX_BYTES) return null;
    const buf = Buffer.from(await res.arrayBuffer());
    return buf.length > MAX_BYTES ? null : buf;
  } catch {
    return null;
  }
}

async function readTakenAt(buf: Buffer): Promise<Date | null> {
  try {
    const exif = await exifr.parse(buf, ["DateTimeOriginal", "CreateDate"]);
    const value = exif?.DateTimeOriginal ?? exif?.CreateDate;
    return value instanceof Date && !Number.isNaN(value.getTime()) ? value : null;
  } catch {
    return null;
  }
}

export async function inspectProofImages(urls: string[]): Promise<ProofImageFacts[]> {
  return Promise.all(
    urls.map(async (url) => {
      const buf = await fetchImage(url);
      if (!buf) return { url, sha256: null, takenAt: null };
      return {
        url,
        sha256: createHash("sha256").update(buf).digest("hex"),
        takenAt: await readTakenAt(buf),
      };
    })
  );
}

export interface ProofCheckSummary {
  flags: string[];
  notes: string[];
  /** The highest confidence the AI score is allowed to keep after these checks. */
  confidenceCap: number;
}

/**
 * Turns the file facts into flags a voter can read, and caps the AI score so a
 * suspicious check-in always goes to a group vote instead of auto-approving.
 */
export function summarizeProofChecks(
  facts: ProofImageFacts[],
  duplicateUrls: string[],
  window: { from: Date | null; to: Date }
): ProofCheckSummary {
  const flags: string[] = [];
  const notes: string[] = [];
  let confidenceCap = 100;

  if (duplicateUrls.length > 0) {
    flags.push("duplicate_photo");
    notes.push(
      duplicateUrls.length === 1
        ? "One photo is the exact same file as an earlier check-in in this challenge."
        : `${duplicateUrls.length} photos are the exact same files as earlier check-ins in this challenge.`
    );
    confidenceCap = Math.min(confidenceCap, 20);
  }

  const dated = facts.filter((f) => f.takenAt);
  const outside = dated.filter(
    (f) => (window.from && f.takenAt! < window.from) || f.takenAt! > window.to
  );
  if (outside.length > 0) {
    flags.push("photo_date_outside_milestone");
    notes.push("At least one photo was taken before this milestone started.");
    confidenceCap = Math.min(confidenceCap, 60);
  }

  if (facts.length > 0 && dated.length === 0) {
    // Screenshots and edited images usually have no camera date. That's common, so it only adds a note.
    flags.push("no_photo_date");
    notes.push("The photos don't say when they were taken, so the date couldn't be checked.");
  }

  return { flags, notes, confidenceCap };
}
