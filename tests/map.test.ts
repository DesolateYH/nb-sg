import { describe, it, expect } from 'vitest'
import {
  BAJUN_EAST, blocked, cellOf, clampToWalkable, pathTo, ringAt, walkGrid,
} from '../shared/map'
import { MOB_SPAWNS } from '../shared/mobs'
import { walkable, NEIGHBOR_DX, NEIGHBOR_DY } from '../shared/pathfind'
import {
  CENTER_X, CENTER_Y, GRID_W, GRID_H, MOB_COUNT, MOB_R, PATROL_RADIUS,
} from '../shared/constants'

const MAP = BAJUN_EAST
const WANT_RING = {
  zhuyeqing: 'bamboo',
  xiaomihou: 'creek',
  hongdiao: 'ruins',
} as const

/** 从中心村八向泛洪，返回可达格集合。对角同样禁止斜穿墙角 */
function floodFromVillage(): Set<number> {
  const g = walkGrid(MAP)
  const start = cellOf(MAP.spawnX, MAP.spawnY)
  const seen = new Set<number>()
  const first = start.cy * g.w + start.cx
  const queue = [first]
  seen.add(first)
  for (let head = 0; head < queue.length; head++) {
    const cur = queue[head]
    const x = cur % g.w
    const y = (cur - x) / g.w
    for (let k = 0; k < 8; k++) {
      const nx = x + NEIGHBOR_DX[k]
      const ny = y + NEIGHBOR_DY[k]
      if (!walkable(g, nx, ny)) continue
      if (k % 2 === 1 && (!walkable(g, nx, y) || !walkable(g, x, ny))) continue
      const ni = ny * g.w + nx
      if (seen.has(ni)) continue
      seen.add(ni)
      queue.push(ni)
    }
  }
  return seen
}

describe('地图基本形状', () => {
  it('巴郡东郊 2400×2400，出生点是中心村且可通行', () => {
    expect(MAP.id).toBe('bajun_east')
    expect(MAP.width).toBe(2400)
    expect(MAP.height).toBe(2400)
    expect(MAP.spawnX).toBe(CENTER_X)
    expect(MAP.spawnY).toBe(CENTER_Y)
    expect(blocked(MAP, MAP.spawnX, MAP.spawnY, MOB_R)).toBe(false)
  })

  it('网格尺寸与常量一致', () => {
    const g = walkGrid(MAP)
    expect(g.w).toBe(GRID_W)
    expect(g.h).toBe(GRID_H)
    expect(g.cells.length).toBe(GRID_W * GRID_H)
  })

  it('walkGrid 命中缓存，同一个 MapDef 拿到同一个对象', () => {
    expect(walkGrid(MAP)).toBe(walkGrid(MAP))
  })
})

describe('硬约束 1：从中心村可达全部刷怪点，且没有孤岛', () => {
  const reach = floodFromVillage()

  it('8 个刷怪点全部可达', () => {
    for (const s of MOB_SPAWNS) {
      const c = cellOf(s.x, s.y)
      const g = walkGrid(MAP)
      expect(walkable(g, c.cx, c.cy)).toBe(true)
      expect(reach.has(c.cy * g.w + c.cx)).toBe(true)
    }
  })

  it('每一个可通行格都从中心村走得到（零孤岛）', () => {
    const g = walkGrid(MAP)
    let walkableCount = 0
    for (let i = 0; i < g.cells.length; i++) if (g.cells[i] === 1) walkableCount++
    expect(reach.size).toBe(walkableCount)
  })
})

describe('硬约束 2：巡逻圆全程可通行', () => {
  it('每个刷怪点半径 120 的巡逻圆上没有一点撞到障碍或出图（连续判定）', () => {
    for (const s of MOB_SPAWNS) {
      for (let i = 0; i < 720; i++) {
        const a = (i / 720) * Math.PI * 2
        const px = s.x + Math.cos(a) * PATROL_RADIUS
        const py = s.y + Math.sin(a) * PATROL_RADIUS
        expect(
          blocked(MAP, px, py, MOB_R),
          `${s.id} 的巡逻圆在 ${Math.round((a * 180) / Math.PI)}° 处被挡`,
        ).toBe(false)
      }
    }
  })

  /**
   * 这一条比上面那条严得多，而且是必须的。
   *
   * sim.settle 把实体推出障碍时认的是 walkGrid（按 PLAYER_R=16 膨胀、量化到 32px 格），
   * 不是连续判定——格子只要有一角碰到膨胀后的障碍就整格作废。怪的巡逻圆是纯几何的、
   * 不认识网格，所以只要圆上有一点落在废格里，settle 每一步都会把怪拽走十几个像素，
   * 表现为原地抽搐。第一版障碍布局就踩了这个坑：m1 的巡逻圆有 35/720 个采样点
   * 落在废格里，只因为一丛竹子的表面离刷怪点 163px。
   *
   * 实际需要的余量 ≈ 120（巡逻半径）+ 16（膨胀）+ 45（格对角量化）≈ 181，
   * 所以**任何障碍的表面到刷怪点的距离要留到 190 以上**，而不是连续判定要求的 138。
   */
  it('巡逻圆的每个采样点都落在 walkGrid 的可通行格里', () => {
    const g = walkGrid(MAP)
    for (const s of MOB_SPAWNS) {
      for (let i = 0; i < 720; i++) {
        const a = (i / 720) * Math.PI * 2
        const c = cellOf(
          s.x + Math.cos(a) * PATROL_RADIUS,
          s.y + Math.sin(a) * PATROL_RADIUS,
        )
        expect(
          walkable(g, c.cx, c.cy),
          `${s.id} 的巡逻圆在 ${Math.round((a * 180) / Math.PI)}° 处落在不可通行格`,
        ).toBe(true)
      }
    }
  })
})

describe('硬约束 3：怪种与所在环对应', () => {
  it('刷怪点正好 8 个，等于 MOB_COUNT', () => {
    expect(MOB_SPAWNS).toHaveLength(MOB_COUNT)
  })

  it('竹叶青在内环、小猕猴在中环、红貂在外环', () => {
    for (const s of MOB_SPAWNS) {
      expect(ringAt(s.x, s.y), `${s.id} ${s.type}`).toBe(WANT_RING[s.type])
    }
  })

  it('ringAt 按到中心村的距离分环，与 x 无关', () => {
    expect(ringAt(CENTER_X, CENTER_Y)).toBe('bamboo')
    expect(ringAt(CENTER_X + 700, CENTER_Y)).toBe('creek')
    expect(ringAt(CENTER_X, CENTER_Y + 700)).toBe('creek')
    expect(ringAt(CENTER_X + 1200, CENTER_Y)).toBe('ruins')
  })
})

describe('pathTo', () => {
  it('空旷处视线直连，只返回一个精确落点', () => {
    // 正北走 200：中心村四面留了 96px 的路口，这条线是通的
    const p = pathTo(MAP, CENTER_X, CENTER_Y, CENTER_X, CENTER_Y - 200)
    expect(p).toEqual([{ x: CENTER_X, y: CENTER_Y - 200 }])
  })

  it('起终点同格也只返回落点，不返回空数组', () => {
    const p = pathTo(MAP, CENTER_X, CENTER_Y, CENTER_X + 4, CENTER_Y + 4)
    expect(p).toHaveLength(1)
  })

  it('隔着断墙时绕行，路径每一点都可通行', () => {
    // 外环西侧断墙：x 120..160，y 1000..1400
    const p = pathTo(MAP, 90, 1200, 260, 1200)
    expect(p.length).toBeGreaterThan(1)
    for (const w of p) expect(blocked(MAP, w.x, w.y, 0)).toBe(false)
  })

  it('终点点在障碍上时退化到最近可通行处，而不是不动', () => {
    // 中心村西北角块：1040..1136 见 BAJUN_EAST
    const p = pathTo(MAP, CENTER_X, CENTER_Y, 1088, 1088)
    expect(p.length).toBeGreaterThan(0)
    const last = p[p.length - 1]
    expect(blocked(MAP, last.x, last.y, 0)).toBe(false)
  })

  it('两次调用返回逐点相同的路径（确定性）', () => {
    const a = pathTo(MAP, 300, 300, 2100, 2100)
    const b = pathTo(MAP, 300, 300, 2100, 2100)
    expect(b).toEqual(a)
    expect(a.length).toBeGreaterThan(0)
  })

  it('落点在图外时先钳进图内再寻路', () => {
    const p = pathTo(MAP, CENTER_X, CENTER_Y, 99999, -500)
    expect(p.length).toBeGreaterThan(0)
    const last = p[p.length - 1]
    expect(last.x).toBeLessThan(MAP.width)
    expect(last.y).toBeGreaterThanOrEqual(0)
  })
})

describe('clampToWalkable', () => {
  it('已在可通行处时原样返回', () => {
    expect(clampToWalkable(MAP, CENTER_X, CENTER_Y)).toEqual({ x: CENTER_X, y: CENTER_Y })
  })

  it('被推进障碍里时推到最近可通行格心', () => {
    const out = clampToWalkable(MAP, 1088, 1088)
    expect(blocked(MAP, out.x, out.y, 0)).toBe(false)
  })
})
