/**
 * 冷却剩余秒数的读法。**纯函数**，不碰 Phaser，所以 hudLayout（普攻那一行）
 * 与 render/skillBar（技能格、触屏「攻」）能共用同一份，不再各写一套。
 *
 * 小于 0.05 秒时 `toFixed(1)` 会印出 `0.0`，而那时 ratio 仍 > 0、遮罩还在——
 * 玩家读到 0 就等于被告知可以放，按下去却没反应。所以剩余时间只要还在走，
 * 显示就永远不小于 0.1。这是「读数与就绪状态一致」而不是纯粹的数学四舍五入。
 */
export function formatCooldown(cdLeft: number, ratio: number): string {
  if (!Number.isFinite(cdLeft) || !Number.isFinite(ratio) || ratio <= 0 || cdLeft <= 0) return ''
  const cd = Math.max(0, cdLeft)
  if (cd >= 10) return String(Math.ceil(cd))
  return Math.max(0.1, cd).toFixed(1)
}
