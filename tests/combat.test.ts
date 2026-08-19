import { describe, it, expect } from 'vitest'
import { boxesOverlap, circleHitsBox, playerBox, mobBox, meleeBoxOf } from '../shared/combat'
import { CLASSES } from '../shared/classes'
import { PLAYER_W, PLAYER_H, MOB_W, MOB_H } from '../shared/constants'

describe('boxesOverlap', () => {
  it('相交返回 true', () => {
    expect(boxesOverlap({ x: 0, y: 0, w: 10, h: 10 }, { x: 5, y: 5, w: 10, h: 10 })).toBe(true)
  })
  it('相离返回 false', () => {
    expect(boxesOverlap({ x: 0, y: 0, w: 10, h: 10 }, { x: 20, y: 0, w: 10, h: 10 })).toBe(false)
  })
  it('恰好贴边不算相交', () => {
    expect(boxesOverlap({ x: 0, y: 0, w: 10, h: 10 }, { x: 10, y: 0, w: 10, h: 10 })).toBe(false)
  })
})

describe('circleHitsBox', () => {
  it('圆心在盒内命中', () => {
    expect(circleHitsBox(5, 5, 1, { x: 0, y: 0, w: 10, h: 10 })).toBe(true)
  })
  it('圆边缘擦到盒角命中', () => {
    expect(circleHitsBox(-1, -1, 2, { x: 0, y: 0, w: 10, h: 10 })).toBe(true)
  })
  it('圆完全在外不命中', () => {
    expect(circleHitsBox(-10, -10, 2, { x: 0, y: 0, w: 10, h: 10 })).toBe(false)
  })
})

describe('meleeBoxOf', () => {
  const spec = CLASSES.jianshi.attack
  it('朝右时命中盒在身体右侧', () => {
    if (spec.kind !== 'melee_box') throw new Error('剑侍普攻应为 melee_box')
    const b = meleeBoxOf(100, 200, 1, spec)
    expect(b.x).toBeGreaterThan(100)
    expect(b.w).toBe(spec.width)
    expect(b.h).toBe(spec.height)
  })
  it('朝左时命中盒在身体左侧', () => {
    if (spec.kind !== 'melee_box') throw new Error('剑侍普攻应为 melee_box')
    const b = meleeBoxOf(100, 200, -1, spec)
    expect(b.x + b.w).toBeLessThan(100 + PLAYER_W)
  })
  it('豪杰的命中盒比剑侍宽', () => {
    const j = CLASSES.jianshi.attack
    const h = CLASSES.haojie.attack
    if (j.kind !== 'melee_box' || h.kind !== 'melee_box') throw new Error('应为 melee_box')
    expect(meleeBoxOf(0, 0, 1, h).w).toBeGreaterThan(meleeBoxOf(0, 0, 1, j).w)
  })
})

describe('实体包围盒', () => {
  it('玩家包围盒尺寸正确', () => {
    const b = playerBox({ x: 10, y: 20 })
    expect(b).toEqual({ x: 10, y: 20, w: PLAYER_W, h: PLAYER_H })
  })
  it('怪包围盒尺寸正确', () => {
    expect(mobBox({ x: 1, y: 2 })).toEqual({ x: 1, y: 2, w: MOB_W, h: MOB_H })
  })
})
