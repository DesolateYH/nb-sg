import { describe, expect, it } from 'vitest'
import {
  MAX_SPECTATORS,
  SPECTATE_SLOTS_PER_PLAYER,
  canSpectate,
  followTarget,
  isParticipant,
  spectateCapacity,
  type SpecPlayer,
} from '../shared/arenaSpectate'

const pl = (id: string, rating: number): SpecPlayer => ({ id, rating })

describe('arena spectating (pure data)', () => {
  it('capacity scales with room size and is capped', () => {
    expect(spectateCapacity(1)).toBe(SPECTATE_SLOTS_PER_PLAYER)
    expect(spectateCapacity(2)).toBe(2 * SPECTATE_SLOTS_PER_PLAYER)
    expect(spectateCapacity(100)).toBe(MAX_SPECTATORS)
  })

  it('capacity guards zero/negative/non-finite room sizes', () => {
    expect(spectateCapacity(0)).toBe(0)
    expect(spectateCapacity(-1)).toBe(0)
    expect(spectateCapacity(NaN)).toBe(0)
    expect(spectateCapacity(Infinity)).toBe(MAX_SPECTATORS)
  })

  it('isParticipant matches exact ids only', () => {
    expect(isParticipant('a', ['a', 'b'])).toBe(true)
    expect(isParticipant('c', ['a', 'b'])).toBe(false)
    expect(isParticipant('a', ['b'])).toBe(false)
    expect(isParticipant('a', null as unknown as string[])).toBe(false)
  })

  it('canSpectate admits an outsider with free slots', () => {
    expect(canSpectate('s1', ['a', 'b'], [], 4)).toBe(true)
  })

  it('canSpectate rejects participants, duplicate spectators and full rooms', () => {
    expect(canSpectate('a', ['a', 'b'], [], 4)).toBe(false)
    expect(canSpectate('s1', ['a', 'b'], ['s1'], 4)).toBe(false)
    expect(canSpectate('s2', ['a', 'b'], ['s1', 's2'], 2)).toBe(false)
    expect(canSpectate('s3', ['a', 'b'], ['s1', 's2'], 2)).toBe(false)
  })

  it('canSpectate guards invalid ids / capacities', () => {
    expect(canSpectate('', ['a'], [], 4)).toBe(false)
    expect(canSpectate(123 as unknown as string, ['a'], [], 4)).toBe(false)
    expect(canSpectate('s', ['a'], [], 0)).toBe(false)
    expect(canSpectate('s', ['a'], null as unknown as string[], 4)).toBe(true)
  })

  it('followTarget picks the highest-rated player, deterministic on ties', () => {
    expect(followTarget([pl('a', 1000), pl('b', 1400), pl('c', 1200)])).toBe('b')
    expect(followTarget([pl('z', 1200), pl('a', 1200)])).toBe('a')
  })

  it('followTarget tolerates bad ratings and empty pools', () => {
    expect(followTarget([])).toBeNull()
    expect(followTarget(null as unknown as SpecPlayer[])).toBeNull()
    const r = followTarget([pl('x', NaN), pl('y', 1000)])
    expect(r).toBe('y')
    expect(followTarget([pl('x', NaN)])).toBe('x')
  })
})
