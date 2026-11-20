import { describe, it, expect } from 'vitest'
import type { Terrain } from '../shared/map'
import { worldStatusLine } from '../client/ui/worldMap'
import { worldEventStatusText } from '../shared/worldEventStatus'
import { worldStatusExLine } from '../client/ui/worldStatusEx'

describe('世界状态行扩展', () => {
  it('保留原时刻/天气/地带，再接一句世界事件', () => {
    const line = worldStatusExLine(12345, 'creek')
    expect(line).toContain(worldStatusLine(12345, 'creek'))
    expect(line).toContain(worldEventStatusText(12345))
  })

  it('四带都读得出各自的带名', () => {
    for (const t of ['bamboo', 'creek', 'ruins', 'scree'] as Terrain[]) {
      expect(worldStatusExLine(0, t)).toContain(worldStatusLine(0, t))
      expect(worldStatusExLine(0, t).length).toBeGreaterThan(worldStatusLine(0, t).length)
    }
  })

  it('非有限 tick 也给出完整行，不漏 NaN/undefined', () => {
    const line = worldStatusExLine(NaN, 'creek')
    expect(line.length).toBeGreaterThan(0)
    expect(line).not.toMatch(/NaN|undefined/)
  })
})
