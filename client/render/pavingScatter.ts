/**
 * 村口石缝的撒点数据（纯函数）。
 *
 * 为什么独立成模块：ground.ts 原来把「角度 / 半径 / 石缝宽度 / 透明度」写死在
 * Phaser 绘制循环里，node 环境既测不到，也没法保证它和 Backdrop 的铺石底用
 * 同一条曲线。本层只产出坐标数据，绘制仍留在 ground.ts；rng 由调用方注入，
 * 消耗顺序与旧内联循环逐位一致，所以接进来后其它地物的随机流不变。
 */
import { pavingRadiusAt } from './pavingCurve'

export interface PavingStone {
  x: number
  y: number
  w: number
  alpha: number
}

/**
 * 按注入 rng 撒 count 颗石缝。每颗消耗 4 次 rng（角度、半径比例、宽度、透明度），
 * 顺序与旧循环一致。坏数量 / 坏中心 / 坏 rng 一律返回空数组。
 */
export function pavingStones(
  count: number, rng: () => number, cx: number, cy: number,
): PavingStone[] {
  if (!Number.isInteger(count) || count < 0 || count > 1000) return []
  if (typeof rng !== 'function') return []
  if (!Number.isFinite(cx) || !Number.isFinite(cy)) return []
  const out: PavingStone[] = []
  for (let i = 0; i < count; i++) {
    const a = rng() * Math.PI * 2
    const rr = Math.sqrt(rng()) * pavingRadiusAt(a) * 0.94
    out.push({
      x: cx + Math.cos(a) * rr,
      y: cy + Math.sin(a) * rr,
      w: 9 + rng() * 10,
      alpha: 0.3 + rng() * 0.25,
    })
  }
  return out
}
