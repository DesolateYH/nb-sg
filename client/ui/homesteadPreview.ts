/**
 * 世界里的「家园地基预览」纯数据：布局怎么摆、贴在哪个点、字怎么写。
 *
 * 画法在 GameScene（Phaser Graphics），数据全在这里，node 可单测。
 * ⚠ 这是一块**演示用**的静态布局：家园真正要落地需要把布局写进存档与协议
 * （tier 4，见 DEFERRED.md），本模块只消费既有的 shared/homestead 纯函数。
 */
import { place } from '../../shared/homestead/layout'
import type { HomesteadLayout } from '../../shared/homestead/types'
import { prosperity } from '../../shared/homestead/expansion'
import { homesteadFestivalTip } from '../../shared/homestead/festivalTip'
import { producerLine } from '../../shared/homestead/producerLine'
import { prosperityBar } from '../../shared/homestead/prosperityBar'
import { seasonGuideLine } from '../../shared/homestead/seasonGuide'
import { upgradeBudget } from '../../shared/homestead/upgradeBudget'
import { welcomeLine } from '../../shared/homestead/welcome'
import { seasonProgress } from '../../shared/world/season'
import { layoutDrawList } from './homesteadGuide'
import { screenY } from '../render/project'

/** 预览贴图的格子边长。比家园面板里的 46 小，世界里只当个路标看 */
export const HOMESTEAD_PREVIEW_CELL_PX = 16
/** 中心村东侧那块空地（脚本扫过 obstacles，144×144 内无障碍） */
export const HOMESTEAD_PREVIEW_AT = { x: 5080, y: 4800 }
export const HOMESTEAD_PREVIEW_LABEL = '家园地基（预览）'

/** 一份能画出来的演示布局：主宅 + 仓库 + 客舍 + 良田 + 石榴树 */
export function homesteadPreviewLayout(): HomesteadLayout {
  let l: HomesteadLayout | null = { buildings: [], expansions: 0 }
  const plan: { id: Parameters<typeof place>[1]; gx: number; gy: number }[] = [
    { id: 'zhuzhai', gx: 0, gy: 0 },
    { id: 'cangku', gx: 4, gy: 0 },
    { id: 'keshe', gx: 0, gy: 4 },
    { id: 'liangtian', gx: 4, gy: 4 },
    { id: 'shiliu', gx: 7, gy: 0 },
  ]
  for (const p of plan) l = place(l, p.id, p.gx, p.gy, 9)
  // 摆不下去就退化成空布局：宁可画不出东西，也不要抛错把场景拖死
  return l ?? { buildings: [], expansions: 0 }
}

/**
 * 预览中心在**场景坐标**里的位置。HOMESTEAD_PREVIEW_AT 是世界坐标，场景里的 y 要
 * 先过 screenY（和驿站、玩家一致）；直接用裸 y 会把整块地基摆到视口之外。
 */
export function homesteadPreviewCenter(): { x: number; y: number } {
  return { x: HOMESTEAD_PREVIEW_AT.x, y: screenY(HOMESTEAD_PREVIEW_AT.y) }
}

/** 布局的局部外接框（像素）。空布局给 0×0 */
export function homesteadPreviewSize(layout: HomesteadLayout): { w: number; h: number } {
  let w = 0
  let h = 0
  for (const item of layoutDrawList(layout, HOMESTEAD_PREVIEW_CELL_PX)) {
    w = Math.max(w, item.rect.x + item.rect.w)
    h = Math.max(h, item.rect.y + item.rect.h)
  }
  return { w, h }
}

/** 升级预算一行：还要多少五铢、几栋可升；没有可升的建筑时直说 */
function upgradeCaptionLine(layout: HomesteadLayout | null | undefined): string {
  const b = upgradeBudget(layout)
  return b.count === 0 ? '升级：暂无可升建筑' : `升级：还需 ${b.total} 五铢（${b.count} 栋可升）`
}

/** 当前季的下标（0 = 春），由世界 tick 现算，与天色同一套论证 */
export function homesteadPreviewSeasonIndex(tick: number): number {
  return seasonProgress(tick).index
}

/** 节令一行。季节随 tick 变，GameScene 只在换季时重写这一行 */
export function homesteadPreviewSeasonLine(layout: HomesteadLayout | null | undefined, tick: number): string {
  return seasonGuideLine(layout, homesteadPreviewSeasonIndex(tick))
}

/** 节令提示的 key：当前限时活动的 id，空档为空串。GameScene 只在 key 变化时重写 */
export function homesteadPreviewFestivalKey(tick: number): string {
  return homesteadFestivalTip(tick)?.id ?? ''
}

/** 节令提示一行：「活动名 · 家园建议」，空档为空串（这一行留白） */
export function homesteadPreviewFestivalLine(tick: number): string {
  const t = homesteadFestivalTip(tick)
  return t ? `${t.name} · ${t.tip}` : ''
}

/** 第一栋产出建筑的基础产出（中性加成，与 summary 的基础产量同口径）；没有则 null */
function producerCaptionLine(layout: HomesteadLayout | null | undefined): string | null {
  const list = layout && Array.isArray(layout.buildings) ? layout.buildings : []
  for (const p of list) {
    const line = producerLine(p, 1000, 1000)
    if (line) return line
  }
  return null
}

/** 标签下面的说明行（每行一句，只从布局现算）。依次：迎客语、繁荣小条、升级预算、产出 */
export function homesteadPreviewCaption(layout: HomesteadLayout | null | undefined): string[] {
  const lines = [
    `迎客：${welcomeLine(layout)}`,
    `繁荣：${prosperityBar(prosperity(layout))}`,
    upgradeCaptionLine(layout),
  ]
  const producer = producerCaptionLine(layout)
  if (producer) lines.push(producer)
  return lines
}

/** 把布局以 (cx, cy) 为中心摆下去：返回 Graphics 的左上角坐标 */
export function homesteadPreviewAnchor(
  layout: HomesteadLayout, cx: number, cy: number,
): { x: number; y: number } {
  const { w, h } = homesteadPreviewSize(layout)
  return { x: cx - w / 2, y: cy - h / 2 }
}
