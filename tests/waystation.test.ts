import { describe, it, expect } from 'vitest'
import {
  HOME_STATION, WAYSTATIONS, WAYSTATION_RANGE,
  isWaystationId, nearWaystation, waystationOf,
} from '../shared/waystation'
import { BAJUN_EAST, blocked, cellOf, ringAt } from '../shared/map'
import { MOB_SPAWNS } from '../shared/mobs'
import { walkable, NEIGHBOR_DX, NEIGHBOR_DY } from '../shared/pathfind'
import { walkGrid } from '../shared/map'
import { CENTER_X, CENTER_Y, PATROL_RADIUS, PLAYER_R } from '../shared/constants'

const MAP = BAJUN_EAST

function reachable(): Set<number> {
  const g = walkGrid(MAP)
  const start = cellOf(MAP.spawnX, MAP.spawnY)
  const seen = new Set<number>([start.cy * g.w + start.cx])
  const q = [start.cy * g.w + start.cx]
  for (let h = 0; h < q.length; h++) {
    const cur = q[h]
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
      q.push(ni)
    }
  }
  return seen
}

describe('驿站的位置', () => {
  it('九座：中心村一座 + 溪谷四座 + 古迹四座', () => {
    expect(WAYSTATIONS).toHaveLength(9)
  })

  it('id 不重名、名字也不重名 —— 传送页上两行一模一样没法选', () => {
    expect(new Set(WAYSTATIONS.map((w) => w.id)).size).toBe(WAYSTATIONS.length)
    expect(new Set(WAYSTATIONS.map((w) => w.name)).size).toBe(WAYSTATIONS.length)
  })

  it('每一座都站得进去，也从中心村走得到', () => {
    const g = walkGrid(MAP)
    const reach = reachable()
    for (const w of WAYSTATIONS) {
      expect(blocked(MAP, w.x, w.y, PLAYER_R), w.name).toBe(false)
      const c = cellOf(w.x, w.y)
      expect(walkable(g, c.cx, c.cy), w.name).toBe(true)
      expect(reach.has(c.cy * g.w + c.cx), w.name).toBe(true)
    }
  })

  /**
   * 驿站被一窝怪守着的话，「传过去喘口气」就变成「传过去挨打」。
   * 340 = 巡逻半径 120 + 220 的余量，和生成器里的 WAY_CLEAR 是同一个数。
   */
  it('离任何刷怪点的巡逻圆都还有余量', () => {
    for (const w of WAYSTATIONS) {
      for (const s of MOB_SPAWNS) {
        expect(Math.hypot(w.x - s.x, w.y - s.y), `${w.name} × ${s.id}`)
          .toBeGreaterThanOrEqual(PATROL_RADIUS + 220)
      }
    }
  })

  it('两两之间拉得开 —— 挨在一起的两座等于只有一座', () => {
    for (let i = 0; i < WAYSTATIONS.length; i++) {
      for (let j = i + 1; j < WAYSTATIONS.length; j++) {
        const a = WAYSTATIONS[i]
        const b = WAYSTATIONS[j]
        expect(Math.hypot(a.x - b.x, a.y - b.y), `${a.name} × ${b.name}`)
          .toBeGreaterThan(600)
      }
    }
  })

  it('中心村驿在竹林、溪谷四座在中环、古迹四座在外环', () => {
    const want: Record<string, string> = {
      cun: 'bamboo', xigu1: 'creek', xigu2: 'creek', xigu3: 'creek', xigu4: 'creek',
      guji1: 'ruins', guji2: 'ruins', guji3: 'ruins', guji4: 'ruins',
    }
    for (const w of WAYSTATIONS) expect(ringAt(w.x, w.y), w.name).toBe(want[w.id])
  })

  /**
   * 一复活就站在驿站的交互范围里的话，传送页会一直亮着。
   * 和货郎、悬赏木牌是同一条规矩（见 shared/npc.ts）。
   */
  it('中心村驿离出生点比交互范围远', () => {
    const home = waystationOf(HOME_STATION)!
    expect(Math.hypot(home.x - CENTER_X, home.y - CENTER_Y))
      .toBeGreaterThan(WAYSTATION_RANGE)
  })

  it('车费越远越贵，中心村免费', () => {
    expect(waystationOf(HOME_STATION)!.fee).toBe(0)
    for (const w of WAYSTATIONS) {
      if (w.id === HOME_STATION) continue
      expect(w.fee, w.name).toBeGreaterThan(0)
    }
    const creek = WAYSTATIONS.filter((w) => w.id.startsWith('xigu'))
    const ruins = WAYSTATIONS.filter((w) => w.id.startsWith('guji'))
    expect(Math.max(...creek.map((w) => w.fee)))
      .toBeLessThan(Math.min(...ruins.map((w) => w.fee)))
  })
})

describe('nearWaystation', () => {
  it('站在碑上认得出来', () => {
    const w = WAYSTATIONS[0]
    expect(nearWaystation(w.x, w.y)?.id).toBe(w.id)
  })

  it('刚好在范围边上算站到了，出去一点就不算', () => {
    const w = WAYSTATIONS[0]
    expect(nearWaystation(w.x + WAYSTATION_RANGE, w.y)?.id).toBe(w.id)
    expect(nearWaystation(w.x + WAYSTATION_RANGE + 1, w.y)).toBe(null)
  })

  it('荒郊野外返回 null', () => {
    expect(nearWaystation(0, 0)).toBe(null)
  })

  it('非有限坐标返回 null —— NaN / Infinity 不该认成最近的那一座', () => {
    expect(nearWaystation(NaN, WAYSTATIONS[0].y)).toBe(null)
    expect(nearWaystation(WAYSTATIONS[0].x, NaN)).toBe(null)
    expect(nearWaystation(Infinity, WAYSTATIONS[0].y)).toBe(null)
    expect(nearWaystation(WAYSTATIONS[0].x, -Infinity)).toBe(null)
    expect(nearWaystation('2570' as unknown as number, WAYSTATIONS[0].y)).toBe(null)
  })

  it('两座都够得着时取最近的一座 —— 但按布局这不该发生，所以顺带钉住', () => {
    // 600 的最小间距保证了不会同时够着两座；这条用例守的是「万一」时的确定性
    for (const w of WAYSTATIONS) expect(nearWaystation(w.x, w.y)?.id).toBe(w.id)
  })
})

describe('isWaystationId', () => {
  it('只认表里的那几个', () => {
    expect(isWaystationId('cun')).toBe(true)
    expect(isWaystationId('__proto__')).toBe(false)
    expect(isWaystationId('')).toBe(false)
    expect(isWaystationId(42)).toBe(false)
    expect(isWaystationId(null)).toBe(false)
  })
})
