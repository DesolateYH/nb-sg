import { describe, expect, it } from 'vitest'
import { CENTER_X, CENTER_Y } from '../shared/constants'
import {
  WAYSTATIONS, WAYSTATION_RANGE, distFromVillage, nearWaystation,
  nearestUnvisitedWaystation, type Waystation,
} from '../shared/waystation'

const [w0, w1] = WAYSTATIONS
const ALL = WAYSTATIONS.map((w) => w.id)

describe('驿站变异硬化（waystation）', () => {
  it('交互半径钉在 90，溪谷车费 30、古迹车费 60', () => {
    expect(WAYSTATION_RANGE).toBe(90)
    for (const w of WAYSTATIONS) {
      if (w.id.startsWith('xigu')) expect(w.fee, w.name).toBe(30)
      if (w.id.startsWith('guji')) expect(w.fee, w.name).toBe(60)
    }
  })

  it('交互范围按欧氏距离算：斜向 (60,60)≈85 算到，(70,70)≈99 算不到', () => {
    expect(nearWaystation(w1.x + 60, w1.y + 60)?.id).toBe(w1.id)
    expect(nearWaystation(w1.x + 70, w1.y + 70)).toBeNull()
  })

  it('交互范围的四个方向都取等：正上下左右 90 都算到', () => {
    expect(nearWaystation(w1.x, w1.y - WAYSTATION_RANGE)?.id).toBe(w1.id)
    expect(nearWaystation(w1.x, w1.y + WAYSTATION_RANGE)?.id).toBe(w1.id)
    expect(nearWaystation(w1.x + WAYSTATION_RANGE, w1.y)?.id).toBe(w1.id)
    expect(nearWaystation(w1.x - WAYSTATION_RANGE, w1.y)?.id).toBe(w1.id)
  })

  it('非有限的玩家坐标不认任何驿站（不能退化成第一座）', () => {
    expect(nearWaystation(Number.NaN, w1.y)).toBeNull()
    expect(nearWaystation(w1.x, Number.POSITIVE_INFINITY)).toBeNull()
  })

  it('离中心村的距离是欧氏距离，且坏形状返回 0', () => {
    expect(distFromVillage(w1)).toBe(Math.hypot(w1.x - CENTER_X, w1.y - CENTER_Y))
    expect(distFromVillage(null as unknown as Waystation)).toBe(0)
    expect(distFromVillage({ ...w0, x: Number.NaN })).toBe(0)
  })

  it('未踏勘筛选：只剩一座未踏勘时无论站在哪都选它', () => {
    const rest = ALL.filter((id) => id !== w1.id)
    expect(nearestUnvisitedWaystation(0, 0, rest)?.id).toBe(w1.id)
  })

  it('访问记录不是数组（如字符串）时按空集合处理，不抛错', () => {
    expect(nearestUnvisitedWaystation(w1.x, w1.y, 'cun' as unknown as string[])?.id).toBe(w1.id)
  })

  it('距离并列时取 WAYSTATIONS 里靠前的那座（严格小于才替换）', () => {
    const mid = { x: (w0.x + w1.x) / 2, y: (w0.y + w1.y) / 2 }
    const only = ALL.filter((id) => id !== w0.id && id !== w1.id)
    expect(nearestUnvisitedWaystation(mid.x, mid.y, only)?.id).toBe(w0.id)
  })

  it('非有限的玩家坐标返回 null', () => {
    expect(nearestUnvisitedWaystation(Number.NaN, 0, [])).toBeNull()
    expect(nearestUnvisitedWaystation(0, Number.POSITIVE_INFINITY, [])).toBeNull()
  })
})
