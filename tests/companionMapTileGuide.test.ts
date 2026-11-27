import { describe, it, expect } from 'vitest'
import { mapTileGuide } from '../shared/companion/mapTileGuide'
import { CELL, GRID_W, GRID_H } from '../shared/constants'

describe('mapTileGuide', () => {
  it('reports tile counts', () => {
    expect(mapTileGuide()).toEqual({ cell: CELL, gridW: GRID_W, gridH: GRID_H, tiles: GRID_W * GRID_H })
  })
})
