import { describe, it, expect } from "vitest";
import { ROYGBIV, accentAt } from "../index";

describe("accentAt", () => {
  it("gives the first seven items the Rainbow in ROYGBIV order", () => {
    expect([0, 1, 2, 3, 4, 5, 6].map((i) => accentAt(i))).toEqual([...ROYGBIV]);
  });

  it("gives neighbouring items different Accent Colours", () => {
    expect(accentAt(0)).not.toBe(accentAt(1));
    expect(accentAt(1)).not.toBe(accentAt(2));
  });

  it("goes round the Rainbow again after violet", () => {
    expect(accentAt(7).name).toBe("red");
    expect(accentAt(8).name).toBe("orange");
    expect(accentAt(15).name).toBe("orange");
  });

  it("wraps a negative index backwards from violet", () => {
    expect(accentAt(-1).name).toBe("violet");
    expect(accentAt(-7).name).toBe("red");
  });

  it("treats a fractional index as the whole item it falls in", () => {
    expect(accentAt(1.9).name).toBe("orange");
  });
});
