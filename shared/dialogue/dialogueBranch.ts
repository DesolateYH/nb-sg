/**
 * 对话分支树 —— 每人一棵小树：开场节点按玩家等级分流到普通或深入话题，再到结束。
 *
 * 上下文外部传入；纯数据、不进协议存档。节点与门槛 demo 自创。
 */
import { NPCS } from '../npc'

export interface Branch {
  choice: string
  to: string
  minLevel: number
}

export interface DialogueNode {
  id: string
  text: string
  branches: readonly Branch[]
}

export type BranchCtx = { level: number; talks: number; kills: number; visited: number; reputation: number }

const make = (rootText: string, deepText: string, endText: string): DialogueNode[] => [
  { id: 'root', text: rootText, branches: [
    { choice: 'normal', to: 'done', minLevel: 1 },
    { choice: 'deep', to: 'secret', minLevel: 5 },
  ] },
  { id: 'secret', text: deepText, branches: [
    { choice: 'leave', to: 'done', minLevel: 1 },
  ] },
  { id: 'done', text: endText, branches: [] },
]

export const TREES: Record<string, readonly DialogueNode[]> = {
  huolang: make('摊上货色齐全，想问什么？', '这批货里有件稀罕物，只卖给熟客。', '好走，再看别的。'),
  tiejiang: make('炉子正旺，有事？', '炉底压着一块好铁，只给识货的人看。', '炉子不等人，慢走。'),
  xuanshangpai: make('告示在此，想问哪桩？', '最里头那张告示，藏着旁的讲究。', '看完了就走吧。'),
}

const isNpc = (id: unknown): id is string =>
  typeof id === 'string' && Object.prototype.hasOwnProperty.call(TREES, id)

const safeLevel = (c: BranchCtx | null | undefined): number => {
  if (!c || typeof c !== 'object') return 0
  return typeof c.level === 'number' && Number.isFinite(c.level) && c.level >= 0
    ? Math.floor(c.level) : 0
}

export function rootOf(id: unknown): string {
  return isNpc(id) ? 'root' : ''
}

export function endNode(id: unknown): string {
  return isNpc(id) ? 'done' : ''
}

/** 节点定义（副本），未知 id / 节点给 null */
export function nodeOf(id: unknown, nodeId: unknown): DialogueNode | null {
  if (!isNpc(id) || typeof nodeId !== 'string') return null
  const node = TREES[id].find((n) => n.id === nodeId)
  return node ? { ...node, branches: node.branches.map((b) => ({ ...b })) } : null
}

/** 按选择跳到下一节点；条件不满足或选择未知则留在当前节点 */
export function nextNode(id: unknown, nodeId: unknown, choice: unknown, c: BranchCtx): string {
  const node = nodeOf(id, nodeId)
  if (!node || typeof choice !== 'string') return ''
  const lv = safeLevel(c)
  const hit = node.branches.find((b) => b.choice === choice && lv >= b.minLevel)
  return hit ? hit.to : node.id
}

/** 从根节点可达的节点数 */
export function reachableCount(id: unknown): number {
  if (!isNpc(id)) return 0
  const nodes = TREES[id]
  const seen = new Set<string>(['root'])
  const queue = ['root']
  while (queue.length) {
    const cur = queue.shift()!
    const node = nodes.find((n) => n.id === cur)
    if (!node) continue
    for (const b of node.branches) {
      if (seen.has(b.to)) continue
      seen.add(b.to)
      queue.push(b.to)
    }
  }
  return seen.size
}

/** 一行可读：节点文本 + 分支选择 */
export function branchLine(id: unknown, nodeId: unknown): string {
  const node = nodeOf(id, nodeId)
  if (!node) return ''
  return `${node.text} ${node.branches.map((b) => b.choice).join(' / ')}`
}

// NPCS 用于覆盖率自检
export function treeCoverage(): number {
  return NPCS.filter(isNpc).length
}
