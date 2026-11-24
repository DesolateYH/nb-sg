import { describe, it, expect } from 'vitest'
import {
  WORLD_SCALE, GREATER_W, GREATER_H, PROVINCE_SIZE, GRID, WORLD_CENTER,
  provinceKey, provinceIndexAt, borderSegments, segmentById,
  GATE_RADIUS, gateAt, clampToWorld, distanceToBorder,
  PROVINCES, provinceAt, worldToLocal, localToWorld,
  provinceName, gateLabel, borderLegend, auditBorders,
} from '../shared/world/borderSegments'

describe('borderSegments — 大世界域边界几何', () => {
  it('大世界是旧图的 3 倍、九域 3×3 格栅、中心在正中央', () => {
    expect(WORLD_SCALE).toBe(3)
    expect(GREATER_W).toBe(28800)
    expect(GREATER_H).toBe(28800)
    expect(PROVINCE_SIZE).toBe(9600)
    expect(GRID).toBe(3)
    expect(WORLD_CENTER).toEqual({ x: 14400, y: 14400 })
  })

  it('全域内一点落在正确的域格栅（col,row）', () => {
    expect(provinceIndexAt(14400, 14400)).toEqual({ col: 1, row: 1 })
    expect(provinceIndexAt(0, 0)).toEqual({ col: 0, row: 0 })
    expect(provinceIndexAt(28799, 28799)).toEqual({ col: 2, row: 2 })
    expect(provinceKey({ col: 1, row: 1 })).toBe('r1c1')
  })

  it('3×3 九域内恰有 12 条内部边界线段，每条带一个关隘锚点', () => {
    const segs = borderSegments()
    expect(segs).toHaveLength(12)
    for (const s of segs) {
      expect(s.gate.x).toBeTypeOf('number')
      expect(s.gate.y).toBeTypeOf('number')
      expect(s.id).toBeTruthy()
      expect(segmentById(s.id)).toBe(s)
    }
  })
})

describe('borderSegments — 守门与边界', () => {
  it('非有限 / 越界坐标 provinceIndexAt 返回 null', () => {
    expect(provinceIndexAt(NaN, 100)).toBeNull()
    expect(provinceIndexAt(100, Infinity)).toBeNull()
    expect(provinceIndexAt(-1, 100)).toBeNull()
    expect(provinceIndexAt(28800, 100)).toBeNull()
    expect(provinceIndexAt(100, 28800)).toBeNull()
  })

  it('clampToWorld 把越界夹回边界内，非有限回退到世界中心', () => {
    expect(clampToWorld(-5, 30000)).toEqual({ x: 0, y: 28799 })
    expect(clampToWorld(30000, -5)).toEqual({ x: 28799, y: 0 })
    expect(clampToWorld(NaN, Infinity)).toEqual({ x: 14400, y: 14400 })
  })

  it('gateAt 只在关隘半径内命中，半径外与坏输入为 null', () => {
    const s = segmentById('v-r1-c1')!
    expect(gateAt(s.gate.x, s.gate.y)).toBe(s)
    expect(gateAt(s.gate.x, s.gate.y + GATE_RADIUS - 1)).toBe(s)
    expect(gateAt(s.gate.x, s.gate.y + GATE_RADIUS + 1)).toBeNull()
    expect(gateAt(NaN, 0)).toBeNull()
  })

  it('distanceToBorder 是到线段所在直线的垂距，非有限返回 Infinity', () => {
    const s = segmentById('v-r1-c1')!
    expect(distanceToBorder(s.fixed + 30, s.gate.y, s)).toBe(30)
    expect(distanceToBorder(NaN, 0, s)).toBe(Infinity)
  })
})

describe('borderSegments — 与既有数据集成', () => {
  it('九域名字与格栅一一对应，中州在正中', () => {
    expect(PROVINCES).toHaveLength(9)
    expect(provinceAt(0, 0)!.name).toBe('北漠')
    expect(provinceAt(28799, 0)!.name).toBe('东莱')
    expect(provinceAt(0, 28799)!.name).toBe('火山')
    expect(provinceAt(28799, 28799)!.name).toBe('南疆')
    expect(provinceAt(14400, 14400)!.name).toBe('中州')
  })

  it('中州局部坐标就是旧图坐标，全域/局部往返一致', () => {
    expect(worldToLocal(14400, 14400)).toEqual({ x: 4800, y: 4800, province: '中州' })
    expect(localToWorld({ col: 1, row: 1 }, 0, 0)).toEqual({ x: 9600, y: 9600 })
    expect(worldToLocal(0, 0)).toEqual({ x: 0, y: 0, province: '北漠' })
    expect(localToWorld({ col: 0, row: 0 }, 4800, 4800)).toEqual({ x: 4800, y: 4800 })
  })

  it('越界 / 非有限坐标的派生查询回退为 null', () => {
    expect(provinceAt(NaN, 0)).toBeNull()
    expect(worldToLocal(28800, 0)).toBeNull()
    expect(localToWorld({ col: 9, row: 9 }, 0, 0)).toBeNull()
  })

  it('localToWorld 拒绝域外局部坐标，保证往返仍落在声明的域', () => {
    expect(localToWorld({ col: 0, row: 0 }, 9600, 0)).toBeNull()
    expect(localToWorld({ col: 0, row: 0 }, -1, 0)).toBeNull()
    expect(localToWorld({ col: 1, row: 1 }, 0, 9600)).toBeNull()
  })
})

describe('borderSegments — 派生文案', () => {
  it('关隘标签含两侧域名与线段 id', () => {
    const s = segmentById('v-r1-c1')!
    const label = gateLabel(s)
    expect(label).toContain('关隘')
    expect(label).toContain('↔')
    expect(label).toContain('v-r1-c1')
    expect(label).toContain(provinceName(s.a)!)
    expect(label).toContain(provinceName(s.b)!)
  })

  it('图例覆盖全部 12 条边界且文案互不相同', () => {
    const legend = borderLegend()
    expect(legend).toHaveLength(12)
    expect(legend[0].id).toBe('v-r0-c0')
    expect(new Set(legend.map((l) => l.text)).size).toBe(12)
  })

  it('域名查询对非法格索引回退为 null', () => {
    expect(provinceName({ col: 1, row: 1 })).toBe('中州')
    expect(provinceName({ col: 9, row: 9 })).toBeNull()
  })
})

describe('borderSegments — 不变量审计', () => {
  it('12 条线段唯一、锚点在线段上、两侧域相邻、门可反查', () => {
    const a = auditBorders()
    expect(a.segments).toBe(12)
    expect(a.gates).toBe(12)
    expect(a.uniqueIds).toBe(12)
    expect(a.allOnSegment).toBe(true)
    expect(a.adjacentSides).toBe(true)
    expect(a.ok).toBe(true)
  })

  it('确定性：重复调用结构与审计结果一致', () => {
    expect(borderSegments()).toEqual(borderSegments())
    expect(auditBorders()).toEqual(auditBorders())
  })
})
