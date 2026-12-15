import { describe, expect, it } from "vitest";
import { decodeShareBuild, encodeShareBuild, type SharedBuild } from "./share-build";

const bowIdeal: SharedBuild = {
  weapon: "bow",
  element: "fire",
  focus: "element",
  hbg: "none",
  mode: "ideal",
  charmSkills: [],
  charmSlots: [],
  gogmaSetId: null,
  gogmaGroupId: null,
};

function tokenOf(value: unknown): string {
  const bytes = new TextEncoder().encode(JSON.stringify(value));
  let binary = "";
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
}

describe("share build links", () => {
  it("locks the wire token for a default bow build", () => {
    expect(encodeShareBuild(bowIdeal)).toBe(
      "eyJ2IjoxLCJ3IjoiYm93IiwiZSI6ImZpcmUiLCJmIjoiZWxlbWVudCIsIm0iOiJpZGVhbCJ9",
    );
    expect(
      decodeShareBuild(
        "eyJ2IjoxLCJ3IjoiYm93IiwiZSI6ImZpcmUiLCJmIjoiZWxlbWVudCIsIm0iOiJpZGVhbCJ9",
      ),
    ).toEqual(bowIdeal);
  });

  it("round-trips pins, focus, and the mhdb version without shifting empty charm slots", () => {
    const shared: SharedBuild = {
      weapon: "heavy-bowgun",
      element: "blast",
      focus: "attack",
      hbg: "wyvernblast",
      mode: "pinned",
      charmSkills: [{ index: 2, skillId: 42, level: 2 }],
      charmSlots: [{ index: 0, size: 1, kind: "weapon" }],
      gogmaSetId: 9,
      gogmaGroupId: null,
      dataVersion: "2026-04-15T01:28:18+00:00",
    };
    expect(decodeShareBuild(encodeShareBuild(shared))).toEqual(shared);
  });

  it("drops an unsafe data version instead of rejecting the build", () => {
    const decoded = decodeShareBuild(
      tokenOf({
        v: 1,
        w: "lance",
        e: "raw",
        f: "affinity",
        m: "reachable",
        d: "not a version",
      }),
    );
    expect(decoded?.weapon).toBe("lance");
    expect(decoded?.dataVersion).toBeUndefined();
  });

  it("rejects unknown versions, weapons, duplicate slots, and garbage", () => {
    expect(decodeShareBuild("")).toBeNull();
    expect(decodeShareBuild("!!!")).toBeNull();
    expect(decodeShareBuild(tokenOf({ v: 2, w: "bow" }))).toBeNull();
    expect(
      decodeShareBuild(
        tokenOf({ v: 1, w: "fishing-rod", e: "fire", f: "element", m: "ideal" }),
      ),
    ).toBeNull();
    expect(
      decodeShareBuild(
        tokenOf({
          v: 1,
          w: "bow",
          e: "fire",
          f: "element",
          m: "ideal",
          cs: [
            [0, 1, 1],
            [0, 2, 1],
          ],
        }),
      ),
    ).toBeNull();
    expect(
      decodeShareBuild(
        tokenOf({
          v: 1,
          w: "bow",
          e: "fire",
          f: "element",
          m: "pinned",
          gs: 0,
        }),
      ),
    ).toBeNull();
  });
});
