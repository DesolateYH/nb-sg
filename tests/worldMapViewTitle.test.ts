import { describe, it, expect } from 'vitest'
import { worldMapTitle } from '../client/render/worldMapView'

describe('worldMapTitle', () => {
  it('标题反映当前地图尺寸 9600×9600', () => {
    const t = worldMapTitle(2, 9)
    expect(t).toContain('9600 × 9600')
    expect(t).not.toContain('4800')
  })
})
