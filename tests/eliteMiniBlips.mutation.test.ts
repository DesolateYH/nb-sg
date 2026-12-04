import { describe, expect, it } from 'vitest'
import { MAP_H, MAP_W } from '../shared/constants'
import { eliteMiniBlips } from '../client/ui/eliteMiniBlips'

const rect = { x: 10, y: 20, w: 100, h: 80 }

describe('eliteMiniBlips — 变异硬化（方框高为 0 与 y 方向夹取）', () => {
  it('高为 0 的小地图方框是坏方框，返回空数组（与宽为 0 同一守卫）', () => {
    expect(eliteMiniBlips([{ x: 100, y: 100, elite: true, dead: false }], { ...rect, h: 0 })).toEqual([])
  })

  it('精英坐标超出地图底边时，纵向也夹进方框底边，不压到 HUD 下面', () => {
    const [p] = eliteMiniBlips([{ x: 0, y: MAP_H + 500, elite: true, dead: false }], rect)
    expect(p).toBeDefined()
    expect(p!.y).toBe(rect.y + rect.h)
  })
})
