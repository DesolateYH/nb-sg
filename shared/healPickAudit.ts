/**
 * 单体治疗四级裁决的不变量审计样例。
 *
 * 把「什么输入该选谁」写成固定样例表并逐条验倒序不变性，作为未来改
 * bestHealPick / pickHealTarget 时的护栏。纯数据，不读外部状态。
 */
import { bestHealPick, type HealPickRank } from './healPick'

export interface HealAuditCase {
  ranks: readonly HealPickRank[]
  expected: string | null
}

const rank = (id: string, hp: number, score: number, exact = 0): HealPickRank =>
  ({ id, hp, score, exact })

/** 冻结要下沉到元素：只冻最外层数组，case / ranks / rank 仍可被改脏。 */
function deepFreeze<T>(v: T): T {
  if (v && typeof v === 'object') {
    for (const child of Object.values(v as Record<string, unknown>)) deepFreeze(child)
    Object.freeze(v)
  }
  return v
}

/** 冻结样例：血量、平方距离、精确距离、id 四级与空/坏输入。 */
export const HEAL_AUDIT_CASES: readonly HealAuditCase[] = deepFreeze([
  { ranks: Object.freeze([rank('near', 5, 25), rank('far', 10, 1)]), expected: 'near' },
  { ranks: Object.freeze([rank('far', 10, 400), rank('near', 10, 25)]), expected: 'near' },
  { ranks: Object.freeze([rank('hi', 10, 0, 0.1), rank('lo', 10, 0, 0.01)]), expected: 'lo' },
  { ranks: Object.freeze([rank('b', 10, 25), rank('a', 10, 25)]), expected: 'a' },
  { ranks: Object.freeze([]), expected: null },
  {
    ranks: Object.freeze([
      { id: 'bad', hp: NaN, score: 0, exact: 0 }, rank('ok', 10, 25),
    ] as HealPickRank[]),
    expected: 'ok',
  },
])

/** 返回所有被破坏的不变量；空数组表示全绿。 */
export function healPickAudit(): string[] {
  const out: string[] = []
  HEAL_AUDIT_CASES.forEach((c, i) => {
    const got = bestHealPick(c.ranks)
    if (got !== c.expected) out.push(`样例 ${i} 期望 ${c.expected}，实际 ${got}`)
    const reversed = bestHealPick([...c.ranks].reverse())
    if (reversed !== c.expected) out.push(`样例 ${i} 倒序结果 ${reversed}`)
  })
  return out
}
