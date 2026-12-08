import { describe, expect, it } from "vitest";
import { describeNoteDraft } from "../index";
import { MAX_NOTE_LENGTH } from "~/lib/notes";

describe("describeNoteDraft", () => {
  it("cannot save an empty draft", () => {
    expect(describeNoteDraft("")).toEqual({
      length: 0,
      limit: MAX_NOTE_LENGTH,
      tooLong: false,
      empty: true,
      canSave: false,
    });
  });

  it("treats a whitespace-only draft as empty, as the server does", () => {
    const draft = describeNoteDraft("   \n ");
    expect(draft.empty).toBe(true);
    expect(draft.canSave).toBe(false);
  });

  it("counts the characters the server will save", () => {
    expect(describeNoteDraft("  hi  ").length).toBe(2);
  });

  it("can save a draft with text in it", () => {
    const draft = describeNoteDraft("Generics are like function arguments");
    expect(draft.empty).toBe(false);
    expect(draft.tooLong).toBe(false);
    expect(draft.canSave).toBe(true);
  });

  it("can save a draft exactly at the limit", () => {
    const draft = describeNoteDraft("a".repeat(MAX_NOTE_LENGTH));
    expect(draft.tooLong).toBe(false);
    expect(draft.canSave).toBe(true);
  });

  it("cannot save a draft one character over the limit", () => {
    const draft = describeNoteDraft("a".repeat(MAX_NOTE_LENGTH + 1));
    expect(draft.tooLong).toBe(true);
    expect(draft.canSave).toBe(false);
  });

  it("ignores surrounding whitespace when checking the limit", () => {
    const draft = describeNoteDraft(` ${"a".repeat(MAX_NOTE_LENGTH)} `);
    expect(draft.length).toBe(MAX_NOTE_LENGTH);
    expect(draft.tooLong).toBe(false);
    expect(draft.canSave).toBe(true);
  });
});
