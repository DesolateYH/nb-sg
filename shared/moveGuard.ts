/** 世界坐标二元组。本模块里所有守门/平滑函数都吃这个形状。 */
export interface Pos {
  x: number
  y: number
}

const ORIGIN: Pos = { x: 0, y: 0 }

/**
 * 非有限坐标守门：任一分量不是有限数（NaN / ±Infinity）就**整单退回** fallback。
 *
 * demo 自创策略（非官方数值）：
 * 只坏一个分量说明这一帧该实体的数据整体不可信，逐分量修补会画出
 * 「贴着地图边缘抖动的残影」；整单退回让它在下一有效帧按新位置出现。
 * 返回**副本**而非入参引用：与 Interpolator / Reconciler 的拷贝语义一致，
 * 调用方事后改返回值（复用对象、对象池）不会污染快照。
 * fallback 自身坏了就退到原点——守门函数不允许把非有限数放出去。
 */
export function finitePos(p: Pos | null | undefined, fallback: Pos = ORIGIN): Pos {
  if (p != null && Number.isFinite(p.x) && Number.isFinite(p.y)) {
    return { x: p.x, y: p.y }
  }
  if (fallback != null && Number.isFinite(fallback.x) && Number.isFinite(fallback.y)) {
    return { x: fallback.x, y: fallback.y }
  }
  return { x: ORIGIN.x, y: ORIGIN.y }
}

/** 位置是否可用。与 finitePos 同一判据，供「不合法就整单丢」的入口复用。 */
export function isFinitePos(p: Pos | null | undefined): boolean {
  return p != null && Number.isFinite(p.x) && Number.isFinite(p.y)
}
