/**
 * 村口石铺的边界曲线（纯数据）。
 *
 * 为什么独立成模块：Backdrop 铺石色的底与 ground.ts 撒石缝的顶必须共用同一条
 * 曲线，原来一个用不规则曲线、一个写死半径 205 的圆，边上就有一圈石块落在
 * 铺石外面的草地上。抽成不依赖 Phaser 的纯函数后，两端共用一份，也能在
 * node 环境直接单测曲线本身。
 *
 * 有限角度的公式与抽离前逐位一致；非有限角度回退到中性半径 208，
 * 免得 NaN 坐标静默流进 Graphics 画出垃圾。
 */
export function pavingRadiusAt(angle: number): number {
  if (!Number.isFinite(angle)) return 208
  return 208 + Math.sin(angle * 3 + 1.4) * 26 + Math.sin(angle * 7 - 0.5) * 14
}

export interface PavingPoint { x: number; y: number }

/**
 * 按步数均匀取角的闭合轮廓。步数必须在 [3, 360] 的整数，中心坐标必须有限；
 * 坏输入返回空数组，让调用方显式跳过绘制而不是画出半圈垃圾。
 */
export function pavingOutline(steps: number, cx: number, cy: number): PavingPoint[] {
  if (!Number.isInteger(steps) || steps < 3 || steps > 360) return []
  if (!Number.isFinite(cx) || !Number.isFinite(cy)) return []
  const out: PavingPoint[] = []
  for (let i = 0; i < steps; i++) {
    const a = (Math.PI * 2 * i) / steps
    const r = pavingRadiusAt(a)
    out.push({ x: cx + Math.cos(a) * r, y: cy + Math.sin(a) * r })
  }
  return out
}
