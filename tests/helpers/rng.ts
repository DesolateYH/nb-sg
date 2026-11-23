/**
 * fuzz/property 测试用的可复现随机源。
 *
 * 失败用例只要记下 seed 就能原样重放——这是 fuzz 能不能进 CI 的前提。
 * mulberry32：32 位状态、无外部依赖、同种子跨平台同序列。
 */
export interface Rng {
  readonly seed: number
  /** [0,1) 内的有限数 */
  next(): number
  /** [min,max] 闭区间整数 */
  int(min: number, max: number): number
  /** 从非空数组里等概率取一个元素 */
  pick<T>(items: readonly T[]): T
}

export function mulberry32(seed: number): Rng {
  let a = seed >>> 0
  const next = (): number => {
    a = (a + 0x6D2B79F5) | 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
  return {
    seed,
    next,
    int: (min, max) => min + Math.floor(next() * (max - min + 1)),
    pick: <T,>(items: readonly T[]): T => {
      if (items.length === 0) throw new Error('rng.pick: empty array')
      return items[Math.floor(next() * items.length)] as T
    },
  }
}

/** 把一整段 fuzz 包进固定种子，失败时打印 seed 即可复现。 */
export function withSeed<T>(seed: number, fn: (r: Rng) => T): T {
  return fn(mulberry32(seed))
}
