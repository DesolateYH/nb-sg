import { type Rng } from './rng'

/** 一个由 Rng 驱动的数据生成器；同 seed 必得同值，便于失败重放。 */
export type Arbitrary<T> = (r: Rng) => T

export function sample<T>(arb: Arbitrary<T>, r: Rng, n: number): T[] {
  return Array.from({ length: n }, () => arb(r))
}

export const int = (min: number, max: number): Arbitrary<number> =>
  (r) => r.int(min, max)

export const float = (min: number, max: number): Arbitrary<number> =>
  (r) => min + r.next() * (max - min)

export const bool: Arbitrary<boolean> = (r) => r.next() < 0.5

export function oneof<T>(...items: T[]): Arbitrary<T> {
  if (items.length === 0) throw new Error('oneof: empty candidates')
  return (r) => r.pick(items)
}

export interface Pos { x: number; y: number }

export const pos: Arbitrary<Pos> = (r) => ({ x: r.int(-5000, 5000), y: r.int(-5000, 5000) })

export interface GridOpts {
  w: number
  h: number
  /** 0..1，墙的比例；0 全空、1 全墙 */
  wallRate: number
}

export interface Grid { w: number; h: number; cells: boolean[][] }

export const grid = (opts: GridOpts): Arbitrary<Grid> => (r) => ({
  w: opts.w,
  h: opts.h,
  cells: Array.from({ length: opts.h }, () =>
    Array.from({ length: opts.w }, () => r.next() < opts.wallRate)),
})
