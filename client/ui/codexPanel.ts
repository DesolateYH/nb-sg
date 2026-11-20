/**
 * 图鉴面板的行 / HTML 数据层 —— 给真正的 UI 挂载点准备好可渲染的行与标记。
 *
 * 只吐字符串和纯对象，不碰 DOM：node 环境能直接单测，Phaser / DOM 那边只负责
 * 把 HTML 塞进容器。名字、稀有度、点亮态全部来自 shared 的派生函数。
 */
import { CODEX_CATEGORIES, CODEX_ENTRIES, type CodexCategory, type CodexRarity } from '../../shared/codexIndex'
import type { CodexProgress } from '../../shared/codexProgress'
import { codexEntryText } from './codexInfo'

export interface CodexPanelRow {
  id: string
  text: string
  lit: boolean
  rarity: CodexRarity
  category: CodexCategory
}

/** 面板行，顺序与图鉴索引一致；filter 非法时不过滤 */
export function codexPanelRows(
  p: CodexProgress | null | undefined, filter?: CodexCategory,
): CodexPanelRow[] {
  const litIds = new Set<string>(
    p && Array.isArray(p.litIds)
      ? p.litIds.filter((x): x is string => typeof x === 'string') : [],
  )
  const useFilter = typeof filter === 'string' && (CODEX_CATEGORIES as readonly string[]).includes(filter)
  return CODEX_ENTRIES
    .filter((e) => !useFilter || e.category === filter)
    .map((e) => {
      const lit = litIds.has(e.id)
      return {
        id: e.id, text: codexEntryText(e, lit),
        lit, rarity: e.rarity, category: e.category,
      }
    })
}

/** HTML 转义：行文本与属性都来自数据表，仍要防住坏存档注入的字符串 */
export function escapeHtml(s: string): string {
  if (typeof s !== 'string') return ''
  return s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
}

/** 渲染成一行行 div。lit 行带 `lit` class，稀有度/id 写在 data 属性上供样式选择 */
export function codexPanelHtml(
  p: CodexProgress | null | undefined, filter?: CodexCategory,
): string {
  return codexPanelRows(p, filter).map((r) =>
    `<div class="codex-entry${r.lit ? ' lit' : ''}" data-id="${escapeHtml(r.id)}" `
    + `data-rarity="${escapeHtml(r.rarity)}">${escapeHtml(r.text)}</div>`,
  ).join('')
}
