import { describe, expect, it } from 'vitest'
import { respawnText } from '../client/ui/hudRespawn'

/**
 * 玩家倒下时，HUD 上要有一行复活倒计时。头顶那行名字只有自己的角色看得到
 * 且在画面中央附近，倒下后视线常常不在那里；左上这一行才是固定位置。
 */
describe('respawnText', () => {
  it('活着时不印（返回空串，由调用方让出这一行给小贴士）', () => {
    expect(respawnText(false, 0)).toBe('')
    expect(respawnText(false, 5)).toBe('')
  })

  it('倒下且有倒计时：印剩余秒数，一位小数，与头顶标签同一写法', () => {
    expect(respawnText(true, 3.24)).toBe('已倒下，3.2s 后复活')
    expect(respawnText(true, 30)).toBe('已倒下，30.0s 后复活')
  })

  it('倒下但倒计时为 0 或坏读数：只说已倒下，不印 NaN，也不印负数秒', () => {
    expect(respawnText(true, 0)).toBe('已倒下')
    expect(respawnText(true, -2)).toBe('已倒下')
    expect(respawnText(true, NaN)).toBe('已倒下')
    expect(respawnText(true, Infinity)).toBe('已倒下')
  })
})
