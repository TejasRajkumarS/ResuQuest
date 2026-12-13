import { describe, expect, it } from "vitest";
import { shuffleArray } from "./shuffle";
describe("shuffleArray", () => {
  it("returns a permutation of the input", () => {
    const input = [1, 2, 3, 4, 5, 6, 7, 8];
    const result = shuffleArray(input);
    expect(result).toHaveLength(input.length);
    expect([...result].sort((a, b) => a - b)).toEqual(input);
  });
  it("does not mutate the input array", () => {
    const input = ["a", "b", "c", "d"];
    const snapshot = [...input];
    shuffleArray(input);
    expect(input).toEqual(snapshot);
  });
  it("handles empty and singleton arrays", () => {
    expect(shuffleArray([])).toEqual([]);
    expect(shuffleArray([42])).toEqual([42]);
  });
});
