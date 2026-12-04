/**
 * 图鉴面板的文案层 —— 只把纯数据翻译成一行行文字，不碰 DOM / Phaser。
 *
 * 测试环境是 node（不是 jsdom），所以面板想被单测就得把「画什么」压成纯函数：
 * 这里出字符串，实际挂到 Menu/Hud 上由调用方决定。名字、进度、奖励都从 shared
 * 的派生函数现取，不另抄一份数值。
 */
import {
  CODEX_CATEGORIES, CODEX_RARITIES,
  type CodexCategory, type CodexRarity, type CodexEntry,
} from '../../shared/codexIndex'
import type { CodexProgress } from '../../shared/codexProgress'
import { CODEX_REWARDS, rewardSummary } from '../../shared/codexReward'

export const CODEX_RARITY_LABEL: Record<CodexRarity, string> = {
  common: '普通', rare: '稀有', epic: '史诗', legend: '传说',
}
export const CODEX_CATEGORY_LABEL: Record<CodexCategory, string> = {
  mob: '怪物', equip: '装备', gather: '采集', landmark: '地标',
}

/** NaN/±Infinity 的计数按 0 显示；其它值原样保留。 */
function finiteCount(v: unknown): unknown {
  return typeof v === 'number' && !Number.isFinite(v) ? 0 : v
}

/** 顶部那一行：图鉴 3/29 · 10% */
export function codexHeaderText(p: CodexProgress | null | undefined): string {
  if (!p || typeof p !== 'object') return '图鉴 0/0 · 0%'
  return `图鉴 ${finiteCount(p.lit)}/${finiteCount(p.total)} · ${finiteCount(p.percent)}%`
}

/** 分类小计那一行：怪物 2/5 */
export function codexCategoryText(p: CodexProgress | null | undefined, c: CodexCategory): string {
  const label = CODEX_CATEGORY_LABEL[c] ?? ''
  const n = p && p.byCategory && p.byCategory[c] ? p.byCategory[c] : { lit: 0, total: 0 }
  return `${label} ${finiteCount(n.lit)}/${finiteCount(n.total)}`
}

/**
 * 单个条目的展示：未点亮时藏起名字，只露稀有度与「？？？」。
 * 名字来自索引（源自既有表），这里不另写；坏条目给空串。
 */
export function codexEntryText(entry: CodexEntry | null | undefined, lit: boolean): string {
  if (!entry || typeof entry !== 'object' || typeof entry.name !== 'string') return ''
  // 必须查自有属性：`??` 挡不住 'toString' 等原型键取出的函数
  const rarity = Object.prototype.hasOwnProperty.call(CODEX_RARITY_LABEL, entry.rarity)
    ? CODEX_RARITY_LABEL[entry.rarity]
    : ''
  return `${rarity} ${lit ? entry.name : '？？？'}`.trim()
}

/** 奖励那一行：奖励 1/5 · 下一个奖励要 10 条，还差 3 */
export function codexRewardLine(p: CodexProgress | null | undefined): string {
  const s = rewardSummary(p)
  // 坏进度下 rewardSummary 给不出下一档；这时指向第一档，免得显示「已全达成」
  const need = s.nextNeed ?? (s.reached === 0 ? CODEX_REWARDS[0]?.need ?? null : null)
  const remaining = s.nextNeed === null && need !== null ? need : s.remaining
  if (need === null) return `奖励 ${s.reached}/${s.total} · 已全达成`
  return `奖励 ${s.reached}/${s.total} · 下一个奖励要 ${need} 条，还差 ${remaining}`
}

/** 面板上的六行：标题 + 四类 + 奖励。坏进度也给出同样行数，UI 不必分支 */
export function codexPanelLines(p: CodexProgress | null | undefined): string[] {
  return [
    codexHeaderText(p),
    ...CODEX_CATEGORIES.map((c) => codexCategoryText(p, c)),
    codexRewardLine(p),
  ]
}

/** 稀有度色阶的顺序，UI 画点时按这个排；导出以免两处各写一份 */
export const CODEX_RARITY_ORDER: readonly CodexRarity[] = CODEX_RARITIES
