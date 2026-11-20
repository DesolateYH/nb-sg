/**
 * 主线任务链自检。纯函数；不进协议/存档。
 *
 * 任务表是手写数据，最容易被改坏的不是逻辑而是**引用**：前置写错一个字母、
 * 目标 id 拼错、两章 order 撞车——运行时不会崩，只会有一条任务永远解锁不了
 * 或进度永远 0/8。这个函数把所有引用关系查一遍，返回可读的问题清单；
 * 当前数据应当返回空数组（tests/storyQuestIntegrity.test.ts 卡住）。
 *
 * 支持传入替换数据，方便把故意写坏的表塞进来验证「抓得到」。
 */

import { ITEMS } from './items'
import { MOBS } from './mobs'
import { NPCS } from './npc'
import { WAYSTATIONS } from './waystation'
import {
  STORY_CHAPTERS, STORY_QUESTS,
  type StoryChapterDef, type StoryQuestDef,
} from './storyQuest'

const own = (table: object, key: string): boolean =>
  Object.prototype.hasOwnProperty.call(table, key)

function targetExists(type: string, target: string): boolean {
  switch (type) {
    case 'kill': return own(MOBS, target)
    case 'collect': return own(ITEMS, target)
    case 'talk': return NPCS.some((n) => n.id === target)
    case 'explore': return WAYSTATIONS.some((w) => w.id === target)
    default: return false
  }
}

/** 问题清单。空数组 = 通过；顺序按发现次序，稳定 */
export function storyValidateChain(
  quests: readonly StoryQuestDef[] = STORY_QUESTS,
  chapters: readonly StoryChapterDef[] = STORY_CHAPTERS,
): string[] {
  const problems: string[] = []
  const qIds = quests.map((q) => q.id)
  const idSet = new Set(qIds)
  if (idSet.size !== qIds.length) problems.push('任务 id 重复')
  const cIds = chapters.map((c) => c.id)
  const cSet = new Set(cIds)
  if (cSet.size !== cIds.length) problems.push('章节 id 重复')
  const orders = chapters.map((c) => c.order)
  if (new Set(orders).size !== orders.length) problems.push('章节 order 重复')

  for (const q of quests) {
    if (!cSet.has(q.chapter)) problems.push(`${q.id}: 章节 ${q.chapter} 不存在`)
    for (const req of q.requires) {
      if (req === q.id) problems.push(`${q.id}: 前置依赖自身`)
      else if (!idSet.has(req)) problems.push(`${q.id}: 前置 ${req} 不存在`)
    }
    const o = q.objective
    if (!Number.isInteger(o.need) || o.need <= 0) problems.push(`${q.id}: need 非法`)
    if (typeof o.target !== 'string' || !targetExists(o.type, o.target)) {
      problems.push(`${q.id}: 目标 ${o.type}/${o.target} 查不到`)
    }
    if (!Number.isFinite(q.reward.wuzhu) || q.reward.wuzhu < 0
      || !Number.isFinite(q.reward.exp) || q.reward.exp < 0) {
      problems.push(`${q.id}: 奖励非法`)
    }
    if (q.lines.length === 0 || q.hint.length === 0) problems.push(`${q.id}: 文案缺失`)
  }

  // 环检测（DFS 三色）。有环时节点留灰色，报一次即可；不会死循环
  const color = new Map<string, 0 | 1 | 2>()
  const visit = (id: string): boolean => {
    if (color.get(id) === 1) return true
    if (color.get(id) === 2) return false
    color.set(id, 1)
    const q = quests.find((x) => x.id === id)
    for (const req of q?.requires ?? []) {
      if (idSet.has(req) && visit(req)) return true
    }
    color.set(id, 2)
    return false
  }
  if (qIds.some((id) => visit(id))) problems.push('前置依赖存在环')
  return problems
}
