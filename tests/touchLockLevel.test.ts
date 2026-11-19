import { describe, expect, it } from 'vitest'
import { touchLockLevels } from '../client/render/touchControls'

/**
 * 触屏未解锁技能按钮上那行「Lv.N」。桌面技能栏的锁格会印解锁等级，
 * 触屏那颗只是变灰 + 一个槽位号 —— 玩家看不出还要练几级。补上同一行。
 */

describe('touchLockLevels', () => {
  it('锁着的格子给出解锁等级', () => {
    const t = touchLockLevels({ locked: [false, true, true], unlockLevels: [1, 3, 8] })
    expect(t[0]).toBe('')
    expect(t[1]).toBe('Lv.3')
    expect(t[2]).toBe('Lv.8')
  })

  it('没锁 / 坏等级不印字', () => {
    const t = touchLockLevels({ locked: [false, true, true], unlockLevels: [1, NaN, 0] })
    expect(t[0]).toBe('')
    expect(t[1]).toBe('')
    expect(t[2]).toBe('')
  })

  it('数组不齐也不抛', () => {
    expect(() => touchLockLevels({ locked: [], unlockLevels: [] })).not.toThrow()
    expect(touchLockLevels({ locked: [true, true], unlockLevels: [5] })[1]).toBe('')
  })
})
