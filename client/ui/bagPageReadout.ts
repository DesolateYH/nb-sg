/**
 * 背包页一眼的完整读数 —— 把既有的占用摘要、满包预警、坏槽审计与页签角标
 * 收进一个纯函数，避免每个调用点各自拼一遍、漏掉其中一项。
 *
 * 关键动机：坏槽（坏快照 / 滚动发布的新物品）仍占格，玩家看到「用了 N/M」
 * 却数不出为什么和件数对不上。把「坏数据几格已忽略」放进同一份读数，
 * 背包页就能解释落差。全部从既有纯函数现算，不进协议、不进存档。
 */
import {
  inventorySummary, inventorySlotAudit, bagFillState,
  type BagSummary, type SlotAudit, type BagFillState,
} from './bagInfo'
import { bagFullBadgeOf } from './menuBadges'
import type { InventorySlot } from '../../shared/types'

export interface BagPageReadout {
  summary: BagSummary
  fill: BagFillState
  audit: SlotAudit
  /** 菜单背包页签角标：满了才亮 */
  badge: boolean
  /** 坏数据提示；没有坏槽时为空串 */
  note: string
}

/** 坏槽总数 = 数组长度 - 正常格；与 inventorySlotAudit 的分类互补 */
function badSlotCount(a: SlotAudit): number {
  return a.missingId + a.unknownId + a.badCount + a.phantom
}

export function bagPageReadout(
  inv: readonly InventorySlot[] | null | undefined, level: number,
): BagPageReadout {
  const summary = inventorySummary(inv, level)
  const audit = inventorySlotAudit(inv)
  const fill = bagFillState(summary)
  const bad = badSlotCount(audit)
  return {
    summary,
    fill,
    audit,
    badge: bagFullBadgeOf(summary),
    note: bad > 0
      ? `有 ${bad} 格坏数据已忽略（${audit.phantom} 空格 / ${audit.missingId} 缺 id / ${audit.unknownId} 不认识 / ${audit.badCount} 件数异常）`
      : '',
  }
}

/** 文案里取一个安全整数，坏读数按 0 —— 绝不把 NaN/undefined 写进玩家看到的字 */
function textCount(n: unknown): number {
  return typeof n === 'number' && Number.isFinite(n) ? n : 0
}

/** 占用那一行：分类件数 + 等级不足，全部从同一份读数取 */
export function bagSummaryLine(r: BagPageReadout): string {
  const s = r?.summary
  const used = textCount(s?.used)
  const total = textCount(s?.total)
  const consumables = textCount(s?.consumables)
  const equips = textCount(s?.equips)
  const materials = textCount(s?.materials)
  const locked = textCount(s?.locked)
  return `占用 ${used}/${total}：消耗品 ${consumables} · 装备 ${equips} · 材料 ${materials}`
    + (locked > 0 ? ` · 等级不足 ${locked}` : '')
}

/** 提示行：先满包预警、再坏数据说明，固定顺序便于截图与测试比对 */
export function bagNoticeLines(r: BagPageReadout): string[] {
  const lines: string[] = []
  if (!r) return lines
  const fill = r.fill?.text
  if (typeof fill === 'string' && fill.length > 0) lines.push(fill)
  if (typeof r.note === 'string' && r.note.length > 0) lines.push(r.note)
  return lines
}

/** 跨模块自检结果，供启动自检与 falsifier 复用 */
export interface BagPageAudit {
  usedMatchesAudit: boolean
  slotsPartitioned: boolean
  fillConsistent: boolean
  badgeConsistent: boolean
  noteConsistent: boolean
  ok: boolean
}

/**
 * 不变量审计：摘要、坏槽审计、满包预警、页签角标、坏数据提示五者必须同一判据。
 * 复用 bagFillState / bagFullBadgeOf 的原始口径，改其中一处而漏掉另一处就会被抓到。
 */
export function auditBagPage(
  inv: readonly InventorySlot[] | null | undefined, level: number,
): BagPageAudit {
  const r = bagPageReadout(inv, level)
  const s = r.summary
  const a = r.audit
  const usedMatchesAudit = s.used === a.used
  const slotsPartitioned = a.used + a.missingId + a.phantom === a.total
  const free = s.total - s.used
  const expectedFill = s.total <= 0 ? 'ok' : (free <= 0 ? 'full' : (free <= 2 ? 'nearly' : 'ok'))
  const fillConsistent = r.fill.fill === expectedFill
  const badgeConsistent = r.badge === (s.total > 0 && s.used >= s.total)
  const bad = badSlotCount(a)
  const noteConsistent = (bad > 0) === (r.note.length > 0)
  return {
    usedMatchesAudit,
    slotsPartitioned,
    fillConsistent,
    badgeConsistent,
    noteConsistent,
    ok: usedMatchesAudit && slotsPartitioned && fillConsistent && badgeConsistent && noteConsistent,
  }
}
