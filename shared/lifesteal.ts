/**
 * 通用吸血（demo 自创）。
 *
 * 游侠 45 级风驰箭走已有「按伤害吸血」的招式特例（在 server/combatResolve.ts），
 * 但那是写死在那一招里的。这里把「按实际扣血回血、按状态层数放大比例」
 * 抽成可复用的纯数据层，供后续招式/装备特效共用。数值是 demo 自创。
 */

/** 吸血比例：基础 + 层数×每层加成，夹在 0~1。脏输入按 0 处理 */
export function lifestealRatio(base: number, stacks: number, perStack: number): number {
  // 基础比例本身就是脏读数时，整份配置不可信：直接按「无吸血」处理，
  // 而不是只把 base 归零后仍接受层数加成（那会凭空造出一个吸血效果）
  if (!Number.isFinite(base)) return 0
  const b = Number.isFinite(base) && base > 0 ? base : 0
  const s = Number.isFinite(stacks) && stacks > 0 ? Math.floor(stacks) : 0
  const p = Number.isFinite(perStack) && perStack > 0 ? perStack : 0
  const r = b + s * p
  if (!Number.isFinite(r)) return 0
  return Math.min(1, Math.max(0, r))
}

/**
 * 一次吸血实际回多少血：实际伤害 × 比例，向下取整，
 * 且不超过缺失血量（满血不回）。脏血量/比例一律 0。
 */
export function lifestealAmount(
  dealt: number, ratio: number, hp: number, maxHp: number,
): number {
  if (!Number.isFinite(dealt) || dealt <= 0) return 0
  if (!Number.isFinite(ratio) || ratio <= 0) return 0
  if (!Number.isFinite(hp) || !Number.isFinite(maxHp) || maxHp <= 0) return 0
  const missing = Math.max(0, maxHp - hp)
  if (missing <= 0) return 0
  const raw = Math.floor(dealt * ratio)
  return Number.isFinite(raw) && raw > 0 ? Math.min(raw, missing) : 0
}
