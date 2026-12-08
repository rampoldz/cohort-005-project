import { describeDraft, type NoteDraft } from "./lib/draft";

export type { NoteDraft };

/**
 * What the note editor shows while the Student types: the character count
 * against the limit, and whether Save would succeed.
 */
export function describeNoteDraft(body: string): NoteDraft {
  return describeDraft(body);
}
