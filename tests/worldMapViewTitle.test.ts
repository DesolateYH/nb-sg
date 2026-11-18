import { describe, it, expect } from 'vitest'
import { worldMapTitle } from '../client/render/worldMapView'

describe('worldMapTitle', () => {
  it('标题反映当前地图尺寸 9600×9600', () => {
    const t = worldMapTitle(2, 9)
    expect(t).toContain('9600 × 9600')
    expect(t).not.toContain('4800')
  })

  it('非有限计数不把 NaN / Infinity 画进标题', () => {
    for (const bad of [NaN, Infinity, -Infinity]) {
      const t = worldMapTitle(bad, 9)
      expect(t).not.toContain('NaN')
      expect(t).not.toContain('Infinity')
      expect(t).toContain('驿站 0 / 9')
    }
  })
})
