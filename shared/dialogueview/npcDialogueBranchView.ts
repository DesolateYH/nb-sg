/**
 * 对话分支视图 —— 给 UI 用的分支条目，纯数据。
 *
 * ⚠ 条目文案 demo 自创。不进协议存档。
 */
import { NPC_PROFILES } from '../npc/npcIdentity'

export interface BranchView {
  id: string
  text: string
}

export const VIEWS: Record<string, BranchView[]> = {
  huolang: [
    { id: 'h1', text: '看货' }, { id: 'h2', text: '打听路况' },
  ],
  tiejiang: [
    { id: 't1', text: '打造' }, { id: 't2', text: '问矿脉' },
  ],
  xuanshangpai: [
    { id: 'x1', text: '看告示' }, { id: 'x2', text: '听闲话' },
  ],
}

const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)
const copy = (v: BranchView): BranchView => ({ ...v })

/** 分支视图（深副本），未知给空 */
export function viewOf(id: unknown): BranchView[] {
  if (!isNpc(id) || !VIEWS[id]) return []
  return VIEWS[id].map(copy)
}

/** 全部视图 id */
export function viewIds(): string[] {
  return Object.values(VIEWS).flat().map((v) => v.id)
}

/** 视图数 */
export function viewCount(id: unknown): number {
  return viewOf(id).length
}

/** 是否某人的视图 id */
export function isView(id: unknown, viewId: unknown): boolean {
  if (typeof viewId !== 'string') return false
  return viewOf(id).some((v) => v.id === viewId)
}

/** 一行可读，未知给空串 */
export function viewLine(id: unknown): string {
  return viewOf(id).map((v) => v.text).join(' / ')
}
