/**
 * 套装里程碑文案：把六套的收集进度写成「还差哪几件」的可读行，并挑出
 * 下一套最值得凑的那一套。纯派生，不进协议/存档。
 *
 * 收集口径复用 codexSetBonus 的 ownedIds（背包有或身上穿着都算拥有），
 * 所以这里的「差几件」与 setCollection 的 owned 永远对得上。
 *
 * ⚠ 文案措辞是 demo 自创；套装本身也是 demo 自创（见 codexSetBonus）。
 */
import { CODEX_SETS, ownedIds, type CodexSet } from './codexSetBonus'
import { ITEMS } from './items'
import type { CodexInput } from './codexProgress'

export interface SetMilestoneLine {
  setId: string
  name: string
  owned: number
  need: number
  complete: boolean
  /** 一行文案：「名字：1/2，差「布甲」」或「名字：已集齐」 */
  text: string
}

export interface NextSetTarget {
  setId: string
  name: string
  owned: number
  need: number
  /** 还缺的道具名，按套装里的顺序 */
  missing: string[]
}

/** 道具 id 转名字。查不到就退回 id 本身，不让整行空掉 */
function nameOf(id: string): string {
  const table = ITEMS as Record<string, { name?: string } | undefined>
  if (!Object.prototype.hasOwnProperty.call(table, id)) return id
  const name = table[id]?.name
  return typeof name === 'string' && name.length > 0 ? name : id
}

function statusOf(set: CodexSet, owned: Set<string>) {
  const have = set.items.filter((id) => owned.has(id)).length
  const missingIds = set.items.filter((id) => !owned.has(id))
  return { have, missingIds, complete: have === set.items.length }
}

/** 六套各一行。坏输入给全零行，不抛 */
export function setMilestoneLines(input: CodexInput | null | undefined): SetMilestoneLine[] {
  const owned = ownedIds(input)
  return CODEX_SETS.map((s) => {
    const { have, missingIds, complete } = statusOf(s, owned)
    const text = complete
      ? `${s.name}：已集齐`
      : `${s.name}：${have}/${s.items.length}，差「${missingIds.map(nameOf).join('、')}」`
    return { setId: s.id, name: s.name, owned: have, need: s.items.length, complete, text }
  })
}

/**
 * 下一套该凑的：未集齐里拥有件数最多的一套（并列取先出现的）。
 * 六套全齐返回 null。
 */
export function nextSetTarget(input: CodexInput | null | undefined): NextSetTarget | null {
  const owned = ownedIds(input)
  let best: { set: CodexSet; have: number; missingIds: string[] } | null = null
  for (const s of CODEX_SETS) {
    const { have, missingIds, complete } = statusOf(s, owned)
    if (complete) continue
    if (!best || have > best.have) best = { set: s, have, missingIds }
  }
  if (!best) return null
  return {
    setId: best.set.id,
    name: best.set.name,
    owned: best.have,
    need: best.set.items.length,
    missing: best.missingIds.map(nameOf),
  }
}
