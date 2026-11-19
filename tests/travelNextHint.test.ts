import { describe, expect, it } from 'vitest'
import { travelNextHint } from '../client/ui/travelInfo'
import { WAYSTATIONS } from '../shared/waystation'

/**
 * 驿站页「下一步去哪座」那一行。全屏地图有 nextWaystationFoot，驿站页本身
 * 只列九座 + 方位，不告诉玩家「离你最近的没去过是哪座」。把同一句话接到页首。
 */

describe('travelNextHint', () => {
  it('还有没踏勘的驿站时给出最近的那座', () => {
    const s = travelNextHint([WAYSTATIONS[0]!.id], 4800, 4800)
    expect(s).toContain('驿站')
    expect(s).not.toBe('')
  })

  it('全走遍时给一句收尾，不留空行', () => {
    const s = travelNextHint(WAYSTATIONS.map((w) => w.id), 4800, 4800)
    expect(s).toContain('都踏勘过')
  })

  it('坏坐标 / 坏 visited 不抛，退化成收尾句', () => {
    expect(travelNextHint([], NaN, NaN)).toContain('都踏勘过')
    expect(travelNextHint(null as never, 0, 0)).toContain('驿站')
  })
})
