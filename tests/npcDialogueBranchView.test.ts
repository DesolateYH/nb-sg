import { describe, it, expect } from 'vitest'
import { NPC_PROFILES } from '../shared/npc/npcIdentity'
import { VIEWS, viewOf, viewLine, viewCount, isView, viewIds } from '../shared/dialogueview/npcDialogueBranchView'

describe('对话分支视图', () => {
  it('每人都有分支视图', () => {
    for (const p of NPC_PROFILES) {
      const list = VIEWS[p.id]
      expect(list.length).toBeGreaterThan(0)
      for (const v of list) expect(v.text.length).toBeGreaterThan(0)
    }
  })

  it('viewOf 返回深副本，未知给空', () => {
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(viewOf(bad)).toEqual([])
      expect(viewLine(bad)).toBe('')
      expect(viewCount(bad)).toBe(0)
      expect(isView(bad, 'x')).toBe(false)
    }
    const list = viewOf('huolang')
    list[0].text = '污染'
    expect(viewOf('huolang')[0].text).not.toBe('污染')
  })

  it('viewIds 列全部视图 id，互不相同', () => {
    const ids = viewIds()
    expect(new Set(ids).size).toBe(ids.length)
    expect(ids).toContain(VIEWS.huolang[0].id)
  })

  it('viewCount 与视图数一致', () => {
    for (const p of NPC_PROFILES) expect(viewCount(p.id)).toBe(VIEWS[p.id].length)
  })

  it('isView / viewLine 守门', () => {
    const id = VIEWS.huolang[0].id
    expect(isView('huolang', id)).toBe(true)
    expect(isView('huolang', 'nope')).toBe(false)
    expect(viewLine('huolang')).toContain(VIEWS.huolang[0].text)
  })
})
