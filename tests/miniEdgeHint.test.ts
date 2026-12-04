import { describe, it, expect } from 'vitest'
import { miniEdgeHint } from '../client/ui/minimapOverlay'
import { MAP_H, MAP_W } from '../shared/constants'

describe('小地图底下「离边」提示', () => {
  it('离图的边远（图中央）时不说话，空串', () => {
    expect(miniEdgeHint(MAP_W / 2, MAP_H / 2)).toBe('')
  })

  it('贴近东边时写出离东边多少步', () => {
    expect(miniEdgeHint(MAP_W - 300, MAP_H / 2)).toBe('离东边 300 步')
  })

  it('非有限坐标返回空串，不伪造方位', () => {
    expect(miniEdgeHint(NaN, 10)).toBe('')
    expect(miniEdgeHint(10, Infinity)).toBe('')
  })
})
