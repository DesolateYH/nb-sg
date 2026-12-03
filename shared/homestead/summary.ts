import { buildingDef } from './catalog'
import { comfortDetail, totalBonusPermille, type ComfortDetail } from './comfort'
import { homesteadLevel, prosperity } from './expansion'
import { fengShuiPermille, fengShuiScore } from './fengshui'
import { productionTotals } from './production'
import type { ItemId } from '../types'
import type { HomesteadLayout, PlacedBuilding } from './types'

/**
 * 家园成就与总览 —— 把前面各层派生出来的数收拢成 UI 能直接画的一份数据。
 *
 * 沿用 shared/achievement.ts 的判据风格：每条成就都是纯函数，判据只来自
 * 布局与「今天拜访了几位好友」，两端各算各的，不进协议、不进存档。
 * 文案里写死数字（「摆 3 件装饰」而不是「多摆点」）—— 玩家要看得见差多少。
 */

export interface HomesteadView {
  /** 今天拜访过的好友数 */
  visits: number
}

export interface HomesteadAchievement {
  id: string
  name: string
  desc: string
  progress: (layout: HomesteadLayout | null | undefined, view: HomesteadView) => { got: number; need: number }
}

const at = (got: number, need: number) => ({ got: Math.max(0, Math.floor(got)), need })
const clean = (v: unknown, fallback = 0) => typeof v === 'number' && Number.isFinite(v) ? v : fallback
const buildingsOf = (l: HomesteadLayout | null | undefined): readonly PlacedBuilding[] =>
  l && typeof l === 'object' && Array.isArray(l.buildings) ? l.buildings : []

const countId = (l: HomesteadLayout | null | undefined, id: string): number =>
  buildingsOf(l).filter((p) => !!p && typeof p === 'object' && p.id === id).length

const distinctIdCount = (l: HomesteadLayout | null | undefined, ids: readonly string[]): number =>
  ids.filter((id) => countId(l, id) > 0).length

/** 五条。门槛全是 demo 自创，挑的是「造第一栋 → 布置 → 兴旺 → 自给 → 走出去」的路线 */
export const HOMESTEAD_ACHIEVEMENTS: readonly HomesteadAchievement[] = [
  { id: 'firstHouse', name: '安家', desc: '造出 1 座主宅', progress: (l) => at(countId(l, 'zhuzhai'), 1) },
  {
    id: 'threeDecor',
    name: '点缀',
    desc: '摆 3 件家具装饰',
    progress: (l) => at(buildingsOf(l).filter((p) => !!p && buildingDef(p.id)?.category === 'decor').length, 3),
  },
  { id: 'level3', name: '兴旺', desc: '家园升到 3 级', progress: (l) => at(homesteadLevel(l), 3) },
  {
    id: 'fullFarm',
    name: '自给自足',
    desc: '四样产出建筑各 1 座',
    progress: (l) => at(distinctIdCount(l, ['liangtian', 'guoyuan', 'changshe', 'shechi']), 4),
  },
  { id: 'visited5', name: '好客之名', desc: '拜访 5 位好友家园', progress: (_l, v) => at(clean(v?.visits), 5) },
]

export function homesteadAchievedIds(
  layout: HomesteadLayout | null | undefined,
  view: HomesteadView,
): string[] {
  return HOMESTEAD_ACHIEVEMENTS.filter((a) => {
    const p = a.progress(layout, view)
    return Number.isFinite(p.got) && p.got >= p.need
  }).map((a) => a.id)
}

export function homesteadAchieveCount(
  layout: HomesteadLayout | null | undefined,
  view: HomesteadView,
): { got: number; all: number } {
  return { got: homesteadAchievedIds(layout, view).length, all: HOMESTEAD_ACHIEVEMENTS.length }
}

export interface HomesteadSummary {
  level: number
  prosperity: number
  buildings: number
  decor: number
  fengshui: number
  comfort: ComfortDetail
  bonusPermille: number
  production: { item: ItemId; count: number }[]
  achieves: { got: number; all: number }
}

/** 汇总。生产按中性加成算「基础一轮产量」，风水与舒适另行展示 */
export function homesteadSummary(
  layout: HomesteadLayout | null | undefined,
  view: HomesteadView,
): HomesteadSummary {
  const fengshui = fengShuiScore(layout)
  const comfort = comfortDetail(layout)
  const bonusPermille = totalBonusPermille(fengShuiPermille(fengshui), comfort.permille)
  return {
    level: homesteadLevel(layout),
    prosperity: prosperity(layout),
    buildings: buildingsOf(layout).filter((p) => !!p && buildingDef(p.id)).length,
    decor: buildingsOf(layout).filter((p) => !!p && buildingDef(p.id)?.category === 'decor').length,
    fengshui,
    comfort,
    bonusPermille,
    production: productionTotals(layout, 1000, 1000),
    achieves: homesteadAchieveCount(layout, view),
  }
}

/** 面板上的引导文案。每行都带一个玩家能去改变的量，不说空话 */
export function homesteadGuideLines(s: HomesteadSummary): string[] {
  // 产出加成是加法（每 100‰ 多 1 个），不是倍率，所以用 ‰ 显示而不是 %
  const bonus = Math.round(s.bonusPermille - 1000)
  const prod = s.production.map((p) => `${p.item} +${p.count}`).join('，') || '暂无产出，先盖一座良田'
  return [
    `家园 ${s.level} 级 · 繁荣 ${s.prosperity} · 建筑 ${s.buildings} 座`,
    `风水 ${s.fengshui >= 0 ? '+' : ''}${s.fengshui} · ${s.comfort.label}（装饰 ${s.comfort.charm}）· 产出加成 ${bonus >= 0 ? '+' : ''}${bonus}‰`,
    `每轮产出：${prod}；建造与升级花费五铢`,
    `家园成就 ${s.achieves.got} / ${s.achieves.all}`,
  ]
}
