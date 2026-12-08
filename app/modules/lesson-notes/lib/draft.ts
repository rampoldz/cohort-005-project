import { MAX_NOTE_LENGTH } from "~/lib/notes";

export type NoteDraft = {
  length: number;
  limit: number;
  tooLong: boolean;
  empty: boolean;
  canSave: boolean;
};

export function describeDraft(body: string): NoteDraft {
  // The server trims before checking both rules, so the count does too:
  // otherwise the counter could read over the limit while Save still works.
  const trimmed = body.trim();
  const tooLong = trimmed.length > MAX_NOTE_LENGTH;
  const empty = trimmed.length === 0;
  return {
    length: trimmed.length,
    limit: MAX_NOTE_LENGTH,
    tooLong,
    empty,
    canSave: !empty && !tooLong,
  };
}
