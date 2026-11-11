import { describe, it, expect } from 'vitest'
import { tileGrid } from '../client/render/tiles'
import { MAP_H, MAP_W } from '../shared/constants'
import { Y_SCALE, } from '../client/render/project'
import { MAX_BAKE_TILE } from '../client/render/tiles'

describe('tiles 9600 边缘', () => {
  it('最后一块瓦片正好贴到图边，不留缝', () => {
    const tiles = tileGrid(MAP_W, Math.round(MAP_H * Y_SCALE), MAX_BAKE_TILE)
    expect(Math.max(...tiles.map((t) => t.x + t.w))).toBe(MAP_W)
    expect(Math.max(...tiles.map((t) => t.y + t.h))).toBe(Math.round(MAP_H * Y_SCALE))
  })
})
