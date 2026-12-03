/**
 * 成就分组读数：把十三条成就按「等级 / 战斗 / 探索 / 一条硬的」四组各数一遍，
 * 供成就页分组画「等级 2/3」那种小标题。纯派生，不进协议/存档。
 *
 * 分组是显式的 id 表，不靠 id 前缀猜。tests 钉住「每条成就恰好属于一组」，
 * 新增成就忘了分组会直接红，而不是悄悄从页面上消失。
 *
 * ⚠ 分组名沿用 achievement.ts 注释里的说法；分组归属是 demo 自创。
 */
import { achievedIds, type AchieveInput } from './achievement'

export interface AchieveGroup {
  id: string
  name: string
  /** 本组包含的成就 id，顺序即展示顺序 */
  ids: readonly string[]
}

export const ACHIEVE_GROUPS: readonly AchieveGroup[] = [
  { id: 'level', name: '等级', ids: ['lv5', 'lv15', 'lv25'] },
  { id: 'combat', name: '战斗', ids: ['kill50', 'kill200', 'elite1', 'elite10', 'bounty5'] },
  { id: 'explore', name: '探索', ids: ['visit3', 'visit5', 'visit7', 'visitAll'] },
  { id: 'hard', name: '一条硬的', ids: ['noDeath'] },
]

export interface AchieveGroupRow {
  id: string
  name: string
  /** 本组已达成条数 */
  got: number
  /** 本组成就总数 */
  all: number
  /** 一行读数：「等级 2/3」 */
  text: string
}

/**
 * 每组一行。坏输入（achievedIds 返回空）全部为 0，行数与组的实际大小仍然正确。
 */
export function achieveGroupReadout(v: AchieveInput | null | undefined): AchieveGroupRow[] {
  const done = new Set(achievedIds(v as AchieveInput))
  return ACHIEVE_GROUPS.map((g) => {
    const got = g.ids.filter((id) => done.has(id)).length
    const all = g.ids.length
    return { id: g.id, name: g.name, got, all, text: `${g.name} ${got}/${all}` }
  })
}
