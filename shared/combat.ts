/**
 * 俯视角判定几何。实体都是圆，坐标是圆心，所以只需要两个函数。
 *
 * 横版时代的 meleeBoxOf / playerBox / mobBox / boxesOverlap / circleHitsBox
 * 一并作废：锁定制不需要命中盒（spec 第 4.7 节），
 * 而 self_aoe / ground_aoe / ally_area 三个原型本来就是圆。
 */

/** 两个圆是否相交。恰好外切算不相交——沿用横版时代 boxesOverlap 的贴边规则 */
export function circlesOverlap(
  ax: number, ay: number, ar: number,
  bx: number, by: number, br: number,
): boolean {
  const dx = ax - bx
  const dy = ay - by
  const r = ar + br
  return dx * dx + dy * dy < r * r
}

/**
 * a 能否打到 b：圆心距小于 range 加双方半径。
 * 语义就是「把 a 的圆放大 range 之后碰不碰到 b」，所以直接复用上面那个，
 * 不重复写一遍平方比较。
 *
 * 半径算进射程是刻意的：贴身重叠时一定打得到，
 * 这是横版时代「近战盒近边越过人物中心」那条设计在圆形世界里的等价物。
 */
export function inRange(
  ax: number, ay: number, ar: number,
  bx: number, by: number, br: number,
  range: number,
): boolean {
  return circlesOverlap(ax, ay, ar + range, bx, by, br)
}

/**
 * 前方线形判定：以 (ax, ay) 为起点、沿 facing 方向长 range、宽 width 的一条带子，
 * 半径 br 的圆 (bx, by) 有没有落在里面。唤灵「灵脉结络」用。
 *
 * 做法是把目标的相对位置投影到朝向轴上：沿轴分量要落在 [0, range] 内，
 * 垂直分量的绝对值不超过半宽加目标半径。**不做旋转矩阵**——
 * 两个点积就够了，也就没有浮点矩阵带来的两端不一致风险。
 */
export function inLine(
  ax: number, ay: number, facing: number,
  range: number, width: number,
  bx: number, by: number, br: number,
): boolean {
  const dx = bx - ax
  const dy = by - ay
  const ux = Math.cos(facing)
  const uy = Math.sin(facing)
  const along = dx * ux + dy * uy
  // 起点处也算命中（贴身放技能不该漏），所以下界放宽一个目标半径
  if (along < -br || along > range + br) return false
  const perp = Math.abs(-dx * uy + dy * ux)
  return perp <= width / 2 + br
}
