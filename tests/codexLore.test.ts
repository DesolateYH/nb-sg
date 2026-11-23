import { describe, it, expect } from 'vitest'
import { CODEX_ENTRIES, codexEntryOf } from '../shared/codexIndex'
import { EQUIPS, PART_NAME } from '../shared/equip'
import { WAYSTATIONS } from '../shared/waystation'
import { MOBS } from '../shared/mobs'
import { ITEMS } from '../shared/items'
import { codexLoreOf, codexLoreText, allCodexLore } from '../shared/codexLore'

describe('图鉴故事与趣闻', () => {
  it('每一条图鉴都有趣闻，标题含名字、正文非空', () => {
    expect(allCodexLore().length).toBe(CODEX_ENTRIES.length)
    for (const e of CODEX_ENTRIES) {
      const l = codexLoreOf(e)!
      expect(l).not.toBeNull()
      expect(l.title).toContain(e.name)
      expect(l.body.length).toBeGreaterThan(0)
      expect(l.trivia.length).toBeGreaterThan(0)
    }
  })

  it('怪物/采集趣闻取自既有数据，不另写会 drift 的名字', () => {
    const snake = codexLoreOf(codexEntryOf('mob:zhuyeqing')!)!
    expect(snake.title).toContain('竹叶青')
    expect(snake.trivia).toContain('五铢')
    const sprite = codexLoreOf(codexEntryOf('gather:zhusun')!)!
    expect(sprite.body).toContain(ITEMS.zhusun.name)
  })

  it('装备趣闻从装备表现取部位与等级', () => {
    const l = codexLoreOf(codexEntryOf('equip:tiejian')!)!
    expect(l.body).toContain(PART_NAME[EQUIPS.tiejian!.part])
    expect(l.body).toContain('1 级')
    expect(l.title).toContain(ITEMS.tiejian.name)
  })

  it('地标趣闻从驿站表现取名字与车费', () => {
    const w = WAYSTATIONS.find((x) => x.id === 'guji1')!
    const l = codexLoreOf(codexEntryOf('landmark:guji1')!)!
    expect(l.title).toContain(w.name)
    expect(l.trivia).toContain(String(w.fee))
  })

  it('一行文案把正文与趣闻接起来', () => {
    const e = codexEntryOf('mob:hongdiao')!
    const l = codexLoreOf(e)!
    expect(codexLoreText(e)).toBe(`${l.body} ${l.trivia}`)
  })

  it('坏条目全灭不抛：null / 非对象 / 缺 sourceId / 原型链键', () => {
    expect(codexLoreOf(null as never)).toBeNull()
    expect(codexLoreOf({} as never)).toBeNull()
    expect(codexLoreOf({ sourceId: '__proto__' } as never)).toBeNull()
    expect(codexLoreText(null as never)).toBe('')
  })
})
