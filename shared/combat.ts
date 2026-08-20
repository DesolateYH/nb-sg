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
