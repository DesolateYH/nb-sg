/**
 * 成就称号：按「已达成成就条数」给一个江湖称号。纯派生，不进协议/存档。
 *
 * 与 socialStanding（按等级）、world/explore（按踏勘）的称号是三条独立读法：
 * 这里读的是「做成了多少件事」，而不是「升了多高」或「走了多远」。
 * 判据全部来自 achieveCount，两端同值。
 *
 * ⚠ 门槛与称号文字全是 demo 自创（官方没有成就称号）。顶档要在现有
 * 成就里拿到 12 条，即「几乎全拿」才够得着（tests 钉住 12 ≤ 成就总数）。
 */
import { achieveCount, type AchieveInput } from './achievement'

export interface AchieveTitleTier {
  /** 达到这一档所需的已达成成就条数（含） */
  min: number
  title: string
}

/** 升序的称号档。demo 自创 */
export const ACHIEVE_TITLES: readonly AchieveTitleTier[] = [
  { min: 0, title: '寻常人' },
  { min: 3, title: '小有所成' },
  { min: 6, title: '声名在外' },
  { min: 9, title: '一方名宿' },
  { min: 12, title: '巴郡传奇' },
]

export interface AchieveTitle {
  /** 当前档序号，0 起 */
  tier: number
  title: string
  /** 已达成的成就条数 */
  got: number
  /** 下一档称号；已到顶为 null */
  nextTitle: string | null
  /** 距下一档还差几条成就；已到顶为 0 */
  remaining: number
}

/**
 * 读出当前称号与下一档。坏输入经 achieveCount 归为 0 条，给最低档，不抛。
 */
export function achieveTitleOf(v: AchieveInput | null | undefined): AchieveTitle {
  const { got } = achieveCount(v as AchieveInput)
  let tier = 0
  for (let i = 0; i < ACHIEVE_TITLES.length; i++) {
    if (got >= ACHIEVE_TITLES[i].min) tier = i
  }
  const next = ACHIEVE_TITLES[tier + 1]
  return {
    tier,
    title: ACHIEVE_TITLES[tier].title,
    got,
    nextTitle: next ? next.title : null,
    remaining: next ? Math.max(0, next.min - got) : 0,
  }
}
