import { describe, it, expect } from 'vitest'
import { CENTER_X, CENTER_Y } from '../shared/constants'
import { nearestUnvisitedWaystation, WAYSTATIONS } from '../shared/waystation'

describe('nearestUnvisitedWaystation 的 visited 入参', () => {
  it('visited 为 null/非数组时不抛错，按「哪都没去过」算', () => {
    expect(() => nearestUnvisitedWaystation(CENTER_X, CENTER_Y, null as never)).not.toThrow()
    expect(nearestUnvisitedWaystation(CENTER_X, CENTER_Y, null as never)).not.toBeNull()
    expect(nearestUnvisitedWaystation(CENTER_X, CENTER_Y, 'cun' as never)).not.toBeNull()
  })

  it('合法 visited 仍然按最近未踏勘的那座算', () => {
    const here = WAYSTATIONS[1]
    const visited = WAYSTATIONS.filter((w) => w.id !== here.id).map((w) => w.id)
    expect(nearestUnvisitedWaystation(here.x, here.y, visited)?.id).toBe(here.id)
  })
})
