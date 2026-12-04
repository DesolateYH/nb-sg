import { describe, expect, it } from 'vitest'
import { BOSS_ENRAGE_TICKS, bossDropRoll, bossHpText, isBossEnraged } from '../shared/dungeonBoss'

describe('dungeonBoss 变异硬化', () => {
  it('血量恰为 0 的 boss 仍按比例判为狂暴（0 不是坏值）', () => {
    expect(isBossEnraged(0, 100, 0)).toBe(true)
  })

  it('残血 0.5 点按比例判为狂暴，不因小于 1 被当成坏值', () => {
    expect(isBossEnraged(0.5, 100, 0)).toBe(true)
  })

  it('血上限恰为 1 的合法 boss 残血时仍狂暴', () => {
    expect(isBossEnraged(0, 1, 0)).toBe(true)
  })

  it('血上限为 0 或 NaN 是坏值，即使时间已过也不狂暴', () => {
    expect(isBossEnraged(0, 0, BOSS_ENRAGE_TICKS + 1)).toBe(false)
    expect(isBossEnraged(0, Number.NaN, BOSS_ENRAGE_TICKS + 1)).toBe(false)
  })

  it('负数时间是坏值，即使残血也不狂暴', () => {
    expect(isBossEnraged(0, 100, -5)).toBe(false)
  })

  it('血量恰为三成不算狂暴（严格小于）', () => {
    expect(isBossEnraged(30, 100, 0)).toBe(false)
  })

  it('时间恰为狂暴时长不算狂暴（严格大于）', () => {
    expect(isBossEnraged(100, 100, BOSS_ENRAGE_TICKS)).toBe(false)
  })

  it('掉落 roll 恰落在分界 0.6 上归第二件', () => {
    expect(bossDropRoll('zhulin_miyuan', 0.6)).toBe('dongwupi')
  })

  it('boss 血条：0 血显示 0%，血上限为 1 时同样正常显示', () => {
    expect(bossHpText(0, 100, false)).toBe('0%')
    expect(bossHpText(0, 1, false)).toBe('0%')
    expect(bossHpText(0.5, 100, false)).toBe('1%')
  })

  it('boss 血条的坏输入给空串：负血、NaN 血上限、零血上限', () => {
    expect(bossHpText(-1, 100, false)).toBe('')
    expect(bossHpText(50, Number.NaN, false)).toBe('')
    expect(bossHpText(0, 0, false)).toBe('')
  })
})
