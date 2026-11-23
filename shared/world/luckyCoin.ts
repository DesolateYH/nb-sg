/**
 * 福币 —— 极少数网格在某一小段时间里会「长出一枚钱」，纯坐标 + tick 派生。
 *
 * 为什么要做：探索路线大多是固定的——驿站、地标、采集点。福币给「在正确的时间路过
 * 正确的格子」一个微小惊喜：它不新增实体、不进协议、不进存档，两端从同一个坐标与
 * tick 用同一个整数哈希算出同一枚币（或算出没有）。面值极低，纯彩头。
 *
 * ⚠ 网格 100px、周期 20 秒、1% 出现率与面值全是 demo 自创（官方无福币）。
 */
export const COIN_GRID = 100
export const COIN_PERIOD = 400

export interface LuckyCoin {
  id: string
  x: number
  y: number
  value: number
}

function hash(gx: number, gy: number, phase: number): number {
  // 整数哈希，不用浮点比较：两端从同一组整数必得同一结果
  let h = (gx * 73856093) ^ (gy * 19349663) ^ (phase * 83492791)
  h = Math.imul(h ^ (h >>> 13), 1274126177)
  return (h ^ (h >>> 16)) >>> 0
}

export function luckyCoinValue(seed: number): number {
  if (!Number.isFinite(seed) || seed < 0 || !Number.isInteger(seed)) return 2
  return ((hash(seed, 0, 0) % 5) + 1) * 2
}

export function luckyCoinAt(x: number, y: number, tick: number): LuckyCoin | null {
  if (!Number.isFinite(x) || !Number.isFinite(y) || !Number.isFinite(tick)) return null
  if (tick < 0 || !Number.isInteger(tick)) return null
  const gx = Math.floor(x / COIN_GRID)
  const gy = Math.floor(y / COIN_GRID)
  const phase = Math.floor(tick / COIN_PERIOD)
  const h = hash(gx, gy, phase)
  if (h % 100 !== 0) return null
  const value = ((h >>> 8) % 5 + 1) * 2
  return { id: `coin-${gx}-${gy}-${phase}`, x: gx * COIN_GRID + COIN_GRID / 2, y: gy * COIN_GRID + COIN_GRID / 2, value }
}
