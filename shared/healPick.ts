/**
 * 单体治疗的平局裁决回归模块。
 *
 * 把 pickHealTarget 的「血量最少 → 平方距离近 → 精确距离近 → id 小」四级
 * 比较单独做成可测的纯函数：所有字段在入口一次性守成合法值，比较过程
 * 只碰有限数与字符串，因此结果只取决于候选集合，不随数组顺序抖动。
 * 不读外部状态、不改 pickHealTarget 本体。
 */

export interface HealPickRank {
  id: string
  hp: number
  score: number
  exact: number
}

function valid(r: unknown): r is HealPickRank {
  return !!r && typeof r === 'object'
    && typeof (r as HealPickRank).id === 'string'
    && Number.isFinite((r as HealPickRank).hp)
    && Number.isFinite((r as HealPickRank).score)
    && Number.isFinite((r as HealPickRank).exact)
}

/** 从 ranks 里挑出最该被治疗的 id；一个合法候选都没有返回 null。 */
export function bestHealPick(ranks: readonly HealPickRank[]): string | null {
  if (!Array.isArray(ranks)) return null
  let bestId: string | null = null
  let bestHp = Infinity
  let bestScore = Infinity
  let bestExact = Infinity
  for (const r of ranks) {
    if (!valid(r)) continue
    if (bestId === null
      || r.hp < bestHp
      || (r.hp === bestHp && (r.score < bestScore
        || (r.score === bestScore && (r.exact < bestExact
          || (r.exact === bestExact && r.id < bestId)))))) {
      bestId = r.id
      bestHp = r.hp
      bestScore = r.score
      bestExact = r.exact
    }
  }
  return bestId
}
