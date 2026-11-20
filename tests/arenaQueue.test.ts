import { describe, expect, it } from 'vitest'
import {
  QUEUE_TOLERANCE_CAP,
  QUEUE_TOLERANCE_PER_S,
  QUEUE_TOLERANCE_START,
  allReady,
  pairPool,
  waitTolerance,
  type QueuePlayer,
} from '../shared/arenaQueue'

const p = (id: string, rating: number): QueuePlayer => ({ id, rating })

describe('arena queue (pure data state)', () => {
  it('waitTolerance widens linearly from the start value', () => {
    expect(waitTolerance(0)).toBe(QUEUE_TOLERANCE_START)
    expect(waitTolerance(1)).toBe(QUEUE_TOLERANCE_START + QUEUE_TOLERANCE_PER_S)
    expect(waitTolerance(3)).toBe(QUEUE_TOLERANCE_START + 3 * QUEUE_TOLERANCE_PER_S)
  })

  it('waitTolerance is capped and guards bad waits', () => {
    expect(waitTolerance(10000)).toBe(QUEUE_TOLERANCE_CAP)
    expect(waitTolerance(-5)).toBe(QUEUE_TOLERANCE_START)
    expect(waitTolerance(NaN)).toBe(QUEUE_TOLERANCE_START)
    expect(waitTolerance(Infinity)).toBe(QUEUE_TOLERANCE_CAP)
  })

  it('allReady requires a non-empty pool where everyone is ready', () => {
    expect(allReady([])).toBe(false)
    expect(allReady([{ id: 'a', ready: true }, { id: 'b', ready: true }])).toBe(true)
    expect(allReady([{ id: 'a', ready: true }, { id: 'b', ready: false }])).toBe(false)
    expect(allReady(null as unknown as { id: string; ready: boolean }[])).toBe(false)
  })

  it('pairPool pairs nearest ratings within tolerance', () => {
    const r = pairPool([p('a', 1000), p('b', 1010), p('c', 1500), p('d', 1510)], 100)
    expect(r.pairs).toEqual([['a', 'b'], ['c', 'd']])
    expect(r.leftovers).toEqual([])
  })

  it('pairPool leaves an odd player and too-far players as leftovers', () => {
    const r = pairPool([p('a', 1000), p('b', 1100), p('c', 1500)], 50)
    expect(r.pairs).toEqual([])
    expect(r.leftovers).toEqual(['a', 'b', 'c'])
    const r2 = pairPool([p('a', 1000), p('b', 1010), p('c', 1500)], 50)
    expect(r2.pairs).toEqual([['a', 'b']])
    expect(r2.leftovers).toEqual(['c'])
  })

  it('pairPool is deterministic and sorts by rating', () => {
    const r = pairPool([p('z', 1010), p('a', 1000)], 100)
    expect(r.pairs).toEqual([['a', 'z']])
  })

  it('pairPool guards invalid tolerance and entries without crashing', () => {
    const pool = [p('a', 1000), p('b', 1010)]
    expect(pairPool(pool, NaN).leftovers).toEqual(['a', 'b'])
    expect(pairPool(pool, -1).leftovers).toEqual(['a', 'b'])
    const bad = [null, p('ok', 1000), { id: 'x', rating: NaN }] as unknown as QueuePlayer[]
    const r = pairPool(bad, 100)
    expect(r.pairs).toEqual([])
    expect(r.leftovers).toContain('ok')
    expect(r.leftovers).toContain('x')
  })

  it('pairPool handles empty and non-array input', () => {
    expect(pairPool([], 100)).toEqual({ pairs: [], leftovers: [] })
    expect(pairPool(null as unknown as QueuePlayer[], 100)).toEqual({ pairs: [], leftovers: [] })
  })
})
