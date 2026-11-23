import { mulberry32 } from './rng'
import { type Arbitrary } from './arbitraries'

export interface ForAllOptions<T> {
  seed?: number
  runs?: number
  /** 给定失败值，返回更「小」的候选；收敛后得到最小反例。 */
  shrink?: (v: T) => T[]
}

export interface ForAllResult<T> {
  ok: boolean
  seed: number
  runs: number
  failing?: T
  failingIndex?: number
  error?: unknown
}

/**
 * property 检查器：用 seed 驱动的生成器抽样；失败时记下反例与原因，
 * 并按 shrink 收敛到最小反例。失败只需记 seed 即可原样重放。
 */
export function forAll<T>(
  arb: Arbitrary<T>,
  predicate: (v: T) => boolean | void,
  opts: ForAllOptions<T> = {},
): ForAllResult<T> {
  const seed = opts.seed ?? 0
  const runs = opts.runs ?? 100
  const r = mulberry32(seed)
  let failing: T | undefined
  let failingIndex: number | undefined
  let error: unknown
  // 反例本身可能就是 undefined，不能用它当「有没有失败」的哨兵。
  let failed = false

  for (let i = 0; i < runs; i++) {
    const v = arb(r)
    try {
      if (predicate(v) === false) {
        failed = true
        failing = v
        failingIndex = i
        error = new Error(`property failed at run ${i} with seed ${seed}: ${JSON.stringify(v)}`)
        break
      }
    } catch (e) {
      failed = true
      failing = v
      failingIndex = i
      error = e
      break
    }
  }

  if (failed && opts.shrink) {
    let cur = failing as T
    // 有界贪心收缩：每一步取第一个仍失败的更小候选。
    for (let guard = 0; guard < 1000; guard++) {
      let next: T | undefined
      // 收缩候选本身可能是 undefined，同样不能用它当「是否找到」的哨兵。
      let found = false
      for (const cand of opts.shrink(cur)) {
        let ok = false
        try { ok = predicate(cand) !== false } catch { ok = false }
        if (!ok) { next = cand; found = true; break }
      }
      if (!found) break
      cur = next as T
    }
    failing = cur
  }

  return !failed
    ? { ok: true, seed, runs }
    : { ok: false, seed, runs, failing, failingIndex, error }
}
