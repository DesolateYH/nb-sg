import { describe, it, expect } from 'vitest'
import { miniZoneTagsFor } from '../client/ui/minimapOverlay'
import { MINIMAP_SIZE } from '../client/ui/hudLayout'

describe('小地图四带字标的组装（相对方框原点）', () => {
  it('返回四个字标，字是竹 / 溪 / 古 / 石，且都落在方框之内', () => {
    const tags = miniZoneTagsFor(MINIMAP_SIZE)
    expect(tags.map((t) => t.text).sort()).toEqual(['古', '溪', '石', '竹'])
    for (const t of tags) {
      expect(t.x).toBeGreaterThanOrEqual(0)
      expect(t.x).toBeLessThanOrEqual(MINIMAP_SIZE)
      expect(t.y).toBeGreaterThanOrEqual(0)
      expect(t.y).toBeLessThanOrEqual(MINIMAP_SIZE)
    }
  })

  it('坏边长（零、负、非有限）返回空数组，不把 NaN 喂给文字对象', () => {
    expect(miniZoneTagsFor(0)).toEqual([])
    expect(miniZoneTagsFor(-168)).toEqual([])
    expect(miniZoneTagsFor(NaN)).toEqual([])
  })
})
