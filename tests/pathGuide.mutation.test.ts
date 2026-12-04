import { describe, expect, it } from 'vitest'
import { pathRemainingLength } from '../client/ui/pathGuide'

// 变异硬化：非数组路径的零读数（步数与拐点都是 0），以及总长溢出成无穷大时兜底为 0 而不是 1。
describe('pathGuide 变异硬化', () => {
  it('路径非数组时读数为零步、零拐点', () => {
    expect(pathRemainingLength(null as unknown as { x: number; y: number }[])).toEqual({ steps: 0, waypoints: 0 })
  })

  it('总长溢出成无穷大时步数兜底为 0，拐点仍按段数计', () => {
    expect(pathRemainingLength([{ x: -1e308, y: 0 }, { x: 1e308, y: 0 }])).toEqual({ steps: 0, waypoints: 1 })
  })
})
