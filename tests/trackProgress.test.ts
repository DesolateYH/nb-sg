import { describe, it, expect } from 'vitest'
import { trackOf } from '../client/ui/targetSpots'

describe('悬赏追踪条的进度数字', () => {
  it('小数 / 负数 / NaN 进度不直接画出来', () => {
    expect(trackOf({ id: 'zhuyeqing', killed: 2.5 })?.progress).toBe('竹叶青 2 / 5')
    expect(trackOf({ id: 'zhuyeqing', killed: -3 })?.progress).toBe('竹叶青 0 / 5')
    expect(trackOf({ id: 'zhuyeqing', killed: NaN })?.progress).toBe('竹叶青 0 / 5')
    expect(trackOf({ id: 'zhuyeqing', killed: Infinity })?.progress).toBe('竹叶青 0 / 5')
  })

  it('合法整数进度照常显示，够数时仍提示交差', () => {
    const t = trackOf({ id: 'zhuyeqing', killed: 3 })
    expect(t?.progress).toBe('竹叶青 3 / 5')
    const done = trackOf({ id: 'zhuyeqing', killed: 5 })
    expect(done?.action).toBe('回木牌交差')
    expect(done?.done).toBe(true)
  })
})
