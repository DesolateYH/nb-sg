/**
 * 探索日志 —— 把四类首次发现（驿站 / 地标 / 彩蛋 / 精英）写成按时间顺序的日志行。
 *
 * 为什么要做：探索进度是一个数字，编年史是宏大叙事，但缺一个「我这一路做过什么」的
 * 私人记录。日志把四类首次发现各写成一行，玩家看到的不是 9/9 而是「今天踏勘了第一座
 * 驿站、在竹海认了第一处地标」。判据全部来自外部传入的发现 id 列表，与探索进度同一
 * 口径，不进协议、不进存档。
 *
 * ⚠ 全部日志文案是 demo 自创（官方无探索日志）。
 */
import { WAYSTATIONS } from '../waystation'
import { LANDMARKS } from './landmarks'
import { EGGS } from './easterEgg'
import { ELITE_IDS } from './eliteLore'

export interface JournalCtx {
  visitedWaystations: readonly string[] | null
  seenLandmarks: readonly string[] | null
  seenEggs: readonly string[] | null
  killedElites: readonly string[] | null
}

export interface JournalEntry {
  id: string
  text: string
}

type Field = 'visitedWaystations' | 'seenLandmarks' | 'seenEggs' | 'killedElites'

interface Rule {
  id: string
  text: string
  field: Field | null
  ids: readonly string[]
}

const RULES: readonly Rule[] = [
  { id: 'arrival', text: '初至巴郡东郊，谷口两间茅屋，一切从这里开始。', field: null, ids: [] },
  { id: 'waystation', text: '踏勘了第一座驿站——此后的路，不必每一步都重走。', field: 'visitedWaystations', ids: WAYSTATIONS.map((w) => w.id) },
  { id: 'landmark', text: '认下第一处地标，地图上的坐标有了名字。', field: 'seenLandmarks', ids: LANDMARKS.map((l) => l.id) },
  { id: 'egg', text: '撞见第一处隐藏之景——原来时候对了，地方会自己开口。', field: 'seenEggs', ids: EGGS.map((e) => e.id) },
  { id: 'elite', text: '放倒第一只守关精英，谷壁下的旧道终于可以靠近。', field: 'killedElites', ids: ELITE_IDS },
]

function count(ids: unknown, real: readonly string[]): number {
  if (!Array.isArray(ids)) return 0
  const valid = new Set<string>(real)
  const seen = new Set<string>()
  for (const id of ids) if (typeof id === 'string' && valid.has(id)) seen.add(id)
  return seen.size
}

export function journalEntries(ctx: JournalCtx | null | undefined): JournalEntry[] {
  const rows: JournalEntry[] = []
  for (const r of RULES) {
    if (!r.field || count(ctx ? ctx[r.field] : null, r.ids) > 0) {
      rows.push({ id: r.id, text: r.text })
    }
  }
  return rows
}

export function journalCount(ctx: JournalCtx | null | undefined): number {
  return journalEntries(ctx).length
}

export function journalText(ctx: JournalCtx | null | undefined): string {
  return journalEntries(ctx).map((r) => `· ${r.text}`).join('\n')
}
