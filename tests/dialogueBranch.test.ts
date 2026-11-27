import { describe, it, expect } from 'vitest'
import { NPCS } from '../shared/npc'
import {
  TREES, rootOf, nodeOf, nextNode, reachableCount, branchLine, endNode,
} from '../shared/dialogue/dialogueBranch'

const ctx = { level: 10, talks: 4, kills: 20, visited: 6, reputation: 30 }
const low = { level: 1, talks: 0, kills: 0, visited: 0, reputation: 0 }

describe('对话分支树', () => {
  it('每名 NPC 都有一棵树，节点与分支字段齐全', () => {
    for (const n of NPCS) {
      const tree = TREES[n.id]
      expect(tree.length).toBeGreaterThan(0)
      for (const node of tree) {
        expect(node.id.length).toBeGreaterThan(0)
        expect(node.text.length).toBeGreaterThan(0)
        for (const b of node.branches) {
          expect(b.choice.length).toBeGreaterThan(0)
          expect(b.to.length).toBeGreaterThan(0)
        }
      }
    }
  })

  it('rootOf / endNode 给出根节点与结束节点 id', () => {
    for (const n of NPCS) {
      expect(nodeOf(n.id, rootOf(n.id))).not.toBeNull()
      expect(nodeOf(n.id, endNode(n.id))).not.toBeNull()
    }
    expect(rootOf('nope')).toBe('')
    expect(endNode('nope')).toBe('')
  })

  it('nodeOf 返回副本，未知 id / 节点给 null', () => {
    const node = nodeOf('huolang', rootOf('huolang'))!
    node.text = '污染'
    expect(nodeOf('huolang', rootOf('huolang'))!.text).not.toBe('污染')
    expect(nodeOf('nope', 'root')).toBeNull()
    expect(nodeOf('toString', 'root')).toBeNull()
    expect(nodeOf('huolang', 'nope')).toBeNull()
  })

  it('nextNode 按条件选分支，不满足则留在当前节点', () => {
    const root = rootOf('huolang')
    const node = nodeOf('huolang', root)!
    const gated = node.branches.find((b) => b.minLevel > low.level)
    if (gated) {
      expect(nextNode('huolang', root, gated.choice, low)).toBe(root)
      expect(nextNode('huolang', root, gated.choice, ctx)).toBe(gated.to)
    }
    expect(nextNode('nope', root, 'x', ctx)).toBe('')
  })

  it('nextNode 未知选择留在当前节点', () => {
    const root = rootOf('huolang')
    expect(nextNode('huolang', root, 'not-a-choice', ctx)).toBe(root)
  })

  it('reachableCount 至少覆盖根与结束节点', () => {
    for (const n of NPCS) expect(reachableCount(n.id)).toBeGreaterThanOrEqual(2)
    expect(reachableCount('nope')).toBe(0)
  })

  it('branchLine 列节点文本与分支选择', () => {
    const line = branchLine('huolang', rootOf('huolang'))
    expect(line.length).toBeGreaterThan(0)
    expect(branchLine('nope', 'root')).toBe('')
  })
})
