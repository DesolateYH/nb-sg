import { describe, it, expect } from 'vitest'
import { dungeonEntryHint, dungeonListText, dungeonRewardPreview } from '../shared/dungeonGuide'
import { DUNGEON_DEFS, dungeonIds } from '../shared/dungeon'

describe('副本文案', () => {
  it('入口提示含副本名、入口等级、boss 名', () => {
    const def = DUNGEON_DEFS['xigu_xianguan']
    const h = dungeonEntryHint('xigu_xianguan')
    expect(h).toContain(def.name)
    expect(h).toContain(String(def.entryLevel))
    expect(h).toContain(def.bossName)
    expect(dungeonEntryHint('nope' as never)).toBe('')
  })

  it('奖励预览含五铢与经验，难度越高数字越大', () => {
    const easy = dungeonRewardPreview('zhulin_miyuan', 'normal')
    const hard = dungeonRewardPreview('zhulin_miyuan', 'nightmare')
    expect(easy).toMatch(/五铢/)
    expect(easy).toMatch(/经验/)
    expect(hard).not.toBe(easy)
    expect(dungeonRewardPreview('nope' as never, 'normal')).toBe('')
  })

  it('列表文案逐张列出所有副本', () => {
    const text = dungeonListText()
    for (const id of dungeonIds()) expect(text).toContain(DUNGEON_DEFS[id].name)
    expect(text.split('\n').length).toBe(dungeonIds().length)
  })
})
