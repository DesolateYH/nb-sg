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

/**
 * 把移动向量限制在 maxSpeed 以内（斜向归一化）。
 *
 * demo 自创参数（非官方数值）：八向输入合成后斜向会是 √2 倍速，
 * 不夹住的话「斜着走比直着走快」，走位手感立刻露馅。
 * 短于上限的向量原样返回（不放大）；非有限分量或非法上限返回零向量。
 */
export function clampMoveVector(dx: number, dy: number, maxSpeed: number): Pos {
  if (!Number.isFinite(dx) || !Number.isFinite(dy)
    || !Number.isFinite(maxSpeed) || maxSpeed <= 0) return { x: 0, y: 0 }
  // 先按最大分量归一化再量长度：直接 hypot(1.5e308, 1.5e308) 会溢出成
  // Infinity，k=0 把合法向量悄悄变成零向量（人原地卡住）。
  const m = Math.max(Math.abs(dx), Math.abs(dy))
  if (m === 0) return { x: 0, y: 0 }
  const ux = dx / m
  const uy = dy / m
  const unitLen = Math.hypot(ux, uy) // 落在 [1, √2]，不会溢出
  // 比较用 m <= maxSpeed/unitLen 而非 m*unitLen <= maxSpeed，避免乘法溢出
  if (m <= maxSpeed / unitLen) return { x: dx, y: dy }
  const k = maxSpeed / unitLen
  return { x: ux * k, y: uy * k }
}
