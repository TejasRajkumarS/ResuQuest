import { describe, expect, it } from 'vitest'
import { calculateTier } from './tiers'

describe('calculateTier boundaries', () => {
  it.each([
    [100, 'S'],
    [85, 'S'],
    [84, 'A'],
    [70, 'A'],
    [69, 'B'],
    [55, 'B'],
    [54, 'C'],
    [40, 'C'],
    [39, 'D'],
    [0, 'D'],
  ] as const)('maps %i%% to tier %s', (percentage, expectedTier) => {
    expect(calculateTier(percentage).tier).toBe(expectedTier)
  })
})
