import { describe, it, expect } from 'vitest'
import { npcDialogue, dialogueReply, type DialogueCtx } from '../shared/world/npcDialogue'

const ctx = (over: Partial<DialogueCtx> = {}): DialogueCtx => ({
  level: 1, visitedWaystations: [], kills: 0, ...over,
})

describe('npcDialogue — 分支对话树', () => {
  it('三名村 NPC 各有一句开场白', () => {
    for (const id of ['huolang', 'xuanshangpai', 'tiejiang']) {
      const node = npcDialogue(id, ctx())
      expect(node).not.toBeNull()
      expect(node!.line.length).toBeGreaterThan(0)
    }
  })

  it('等级决定开场白换档：新手段与高阶段不同', () => {
    const low = npcDialogue('huolang', ctx({ level: 1 }))!.line
    const mid = npcDialogue('huolang', ctx({ level: 10 }))!.line
    const high = npcDialogue('huolang', ctx({ level: 20 }))!.line
    expect(new Set([low, mid, high]).size).toBe(3)
  })

  it('踏勘满九驿后货郎改口', () => {
    const all = ['cun', 'xigu1', 'xigu2', 'xigu3', 'xigu4', 'guji1', 'guji2', 'guji3', 'guji4']
    const base = npcDialogue('huolang', ctx())!.line
    const seen = npcDialogue('huolang', ctx({ visitedWaystations: all }))!.line
    expect(seen).not.toBe(base)
  })

  it('选项随等级解锁：铁匠的打造话题 12 级才出现', () => {
    const lowIds = npcDialogue('tiejiang', ctx({ level: 1 }))!.options.map((o) => o.id)
    const highIds = npcDialogue('tiejiang', ctx({ level: 12 }))!.options.map((o) => o.id)
    expect(lowIds).not.toContain('forge')
    expect(highIds).toContain('forge')
  })

  it('reply 对合法选项产出文字，未知选项返回空串', () => {
    expect(dialogueReply('huolang', 'price', ctx()).length).toBeGreaterThan(0)
    expect(dialogueReply('huolang', 'nope', ctx())).toBe('')
  })

  it('坏输入不抛错：未知 id / 原型键 / null ctx / NaN 等级 / 非数组踏勘', () => {
    expect(npcDialogue('nope', ctx())).toBeNull()
    expect(npcDialogue('toString', ctx())).toBeNull()
    expect(npcDialogue('huolang', null)).not.toBeNull()
    expect(npcDialogue('huolang', ctx({ level: NaN }))!.line.length).toBeGreaterThan(0)
    expect(npcDialogue('huolang', ctx({ visitedWaystations: null as never }))!.line.length).toBeGreaterThan(0)
    expect(dialogueReply('toString', 'price', ctx())).toBe('')
  })

  it('对话行不含 Object 原型泄漏', () => {
    expect(npcDialogue('huolang', ctx())!.line).not.toContain('[object')
  })
})
