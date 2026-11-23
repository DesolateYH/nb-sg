import { describe, it, expect } from 'vitest'
import {
  BAJUN_EAST, blocked, cellOf, clampToWalkable, pathTo, ringAt, ringBoundary,
  ringRadiusAt, walkGrid,
} from '../shared/map'
import { MOB_SPAWNS } from '../shared/mobs'
import type { MobType } from '../shared/types'
import { walkable, NEIGHBOR_DX, NEIGHBOR_DY } from '../shared/pathfind'
import {
  CENTER_X, CENTER_Y, GRID_W, GRID_H, MAP_W, MOB_COUNT, MOB_R, PATROL_RADIUS,
  PLAYER_R, RING_INNER, RING_MID, RING_OUTER,
} from '../shared/constants'

const MAP = BAJUN_EAST
const WANT_RING: Record<MobType, string> = {
  zhuyeqing: 'bamboo',
  xiaomihou: 'creek',
  hongdiao: 'ruins',
  xiaohongzhu: 'scree',
}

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
  it('巴郡东郊 9600×9600，出生点是中心村且可通行', () => {
    expect(MAP.id).toBe('bajun_east')
    expect(MAP.width).toBe(9600)
    expect(MAP.height).toBe(9600)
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

  it('刷怪点全部可达', () => {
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
  it('刷怪点数量等于 MOB_COUNT', () => {
    expect(MOB_SPAWNS).toHaveLength(MOB_COUNT)
  })

  /**
   * **精英是例外**：它们守在第四带（乱石岗），那是谷壁脚下那一圈碎石。
   * 精英的怪种仍然是红貂，但位置按「往外走的理由」定，不按怪种定。
   */
  it('竹叶青在竹林、小猕猴在溪谷、红貂在古迹；精英在乱石岗', () => {
    for (const s of MOB_SPAWNS) {
      const want = s.elite ? 'scree' : WANT_RING[s.type]
      expect(ringAt(s.x, s.y), `${s.id} ${s.type}${s.elite ? '(精英)' : ''}`).toBe(want)
    }
  })

  it('中心村是竹林、图角是乱石岗，四带由内到外都走得到', () => {
    expect(ringAt(CENTER_X, CENTER_Y)).toBe('bamboo')
    // 图角。半对角 2400×√2 ≈ 3394，远在外环 1950×1.16 = 2262 之外
    expect(ringAt(CENTER_X + 4790, CENTER_Y + 4790)).toBe('scree')
    // 沿正东这条线往外走，四带应当按顺序各出现一次 —— 这一条钉住
    // 「四带是同心的、不会互相穿插」，也钉住每一带都真的有宽度
    const seen: string[] = []
    for (let d = 0; d < 4790; d += 8) {
      const t = ringAt(CENTER_X + d, CENTER_Y)
      if (seen[seen.length - 1] !== t) seen.push(t)
    }
    expect(seen).toEqual(['bamboo', 'creek', 'ruins', 'scree'])
  })
})

/**
 * 地带边界与障碍布局的「不规则度」。
 *
 * 这一组不是在验功能，是在**锁住美术意图**：地形一开始是完美的同心圆加四个
 * 对称角块，俯视下读起来像个靶心。下面这些断言让它回不去——谁把边界改回正圆、
 * 或者把布局改回轴对称，这里就会红。
 */
describe('地形不规则度', () => {
  const ANGLES = Array.from({ length: 360 }, (_, i) => (i * Math.PI) / 180)

  it('地带边界不是圆：半径随方位起伏至少 ±10%', () => {
    const rs = ANGLES.map((a) => ringRadiusAt(RING_INNER, a))
    const min = Math.min(...rs)
    const max = Math.max(...rs)
    expect(max / RING_INNER).toBeGreaterThan(1.1)
    expect(min / RING_INNER).toBeLessThan(0.9)
  })

  it('四条边界永不互相穿插 —— 由内到外严格递增', () => {
    for (const a of ANGLES) {
      expect(ringRadiusAt(RING_INNER, a)).toBeLessThan(ringRadiusAt(RING_MID, a))
      expect(ringRadiusAt(RING_MID, a)).toBeLessThan(ringRadiusAt(RING_OUTER, a))
    }
  })

  /**
   * 最外那条边界的最大半径必须压在半图宽之内，否则最外那一带会在
   * 正东正西这种轴向上被图边挤没 —— 一整带就成了一条几像素的缝。
   * 这一条是 constants.ts 上 RING_OUTER 那段推导的可执行版本。
   */
  it('最外那条边界不越过图边', () => {
    const max = Math.max(...ANGLES.map((a) => ringRadiusAt(RING_OUTER, a)))
    expect(max).toBeLessThan(MAP_W / 2)
    // 而且要留得下一条真正走得进去的带子，不是一条缝
    expect(MAP_W / 2 - max).toBeGreaterThan(100)
  })

  it('ringBoundary 的非法 steps 不死循环且返回空', () => {
    expect(ringBoundary(RING_INNER, Infinity)).toEqual([])
    expect(ringBoundary(RING_INNER, NaN)).toEqual([])
    expect(ringBoundary(RING_INNER, 0)).toEqual([])
    expect(ringBoundary(RING_INNER, 2)).toEqual([])
  })

  it('ringBoundary 的每个点都正好压在地带交界上', () => {
    for (const base of [RING_INNER, RING_MID, RING_OUTER]) {
      for (const p of ringBoundary(base, 64)) {
        // 往圆心挪 6px 与往外挪 6px，必须落在不同的地带
        const a = Math.atan2(p.y - CENTER_Y, p.x - CENTER_X)
        const inner = ringAt(p.x - Math.cos(a) * 6, p.y - Math.sin(a) * 6)
        const outer = ringAt(p.x + Math.cos(a) * 6, p.y + Math.sin(a) * 6)
        expect(inner).not.toBe(outer)
      }
    }
  })

  it('障碍布局不是轴对称的', () => {
    // 以中心村为轴做水平镜像，能对上的障碍不该超过一成。
    // 四个对称角块那一版这里是 100%。
    const key = (x: number, y: number) => `${Math.round(x / 24)},${Math.round(y / 24)}`
    const set = new Set(MAP.obstacles.map((o) => {
      const c = o.shape === 'circle' ? { x: o.x, y: o.y } : { x: o.x + o.w / 2, y: o.y + o.h / 2 }
      return key(c.x, c.y)
    }))
    let mirrored = 0
    for (const o of MAP.obstacles) {
      const c = o.shape === 'circle' ? { x: o.x, y: o.y } : { x: o.x + o.w / 2, y: o.y + o.h / 2 }
      if (set.has(key(2 * CENTER_X - c.x, c.y))) mirrored++
    }
    expect(mirrored / MAP.obstacles.length).toBeLessThan(0.1)
  })

  it('障碍的尺寸有明显的参差，不是一套模板复制的', () => {
    const circles = MAP.obstacles.filter((o) => o.shape === 'circle')
    const radii = circles.map((o) => (o as { r: number }).r)
    const kinds = new Set(radii)
    // 上一版 6 丛竹子全是 r=44，只有 1 种半径。
    // **不能再写「种数 > 个数的一半」**：半径取的是 24~58 的整数，
    // 至多 35 种，而图放大之后圆形障碍有一百多个 —— 那条断言从此不可能成立，
    // 它守的其实是「有没有用模板」。换成两条直接表达这件事的：
    // 种数够多，且没有哪一种独大
    expect(kinds.size).toBeGreaterThan(20)
    const most = Math.max(...[...kinds].map((r) => radii.filter((v) => v === r).length))
    expect(most / radii.length).toBeLessThan(0.2)
  })

  /**
   * 出生点的四个正方向必须走得通，**而且要按 walkGrid 判**。
   * 寻路认的是膨胀 16 再量化到 32px 的格子，障碍只要探进格子 2px 整格就废；
   * 连续判定看着还有十几 px 余量，寻路却已经在绕路了。
   * 差这一点的后果是「往正南走」时朝向变成 0——第一个 waypoint 被挤到了侧面。
   */
  it('出生点四个正方向 300px 内在 walkGrid 里没有废格', () => {
    const g = walkGrid(MAP)
    for (const [dx, dy, name] of [[1, 0, '正东'], [-1, 0, '正西'], [0, -1, '正北'], [0, 1, '正南']] as const) {
      for (let d = 20; d <= 300; d += 16) {
        const c = cellOf(MAP.spawnX + dx * d, MAP.spawnY + dy * d)
        expect(walkable(g, c.cx, c.cy), `出生点${name} ${d}px 处是废格`).toBe(true)
      }
    }
  })
})

describe('pathTo', () => {
  it('空旷处视线直连，只返回一个精确落点', () => {
    // 正北走 200：中心村北面两间屋舍之间留了口子（x 1144..1262），这条线是通的
    const p = pathTo(MAP, CENTER_X, CENTER_Y, CENTER_X, CENTER_Y - 200)
    expect(p).toEqual([{ x: CENTER_X, y: CENTER_Y - 200 }])
  })

  it('起终点同格也只返回落点，不返回空数组', () => {
    const p = pathTo(MAP, CENTER_X, CENTER_Y, CENTER_X + 4, CENTER_Y + 4)
    expect(p).toHaveLength(1)
  })

  it('隔着断墙时绕行，路径每一点都可通行', () => {
    // 墙从地图里**现取**，不写死坐标：上一版写死了「外环西侧断墙 x 120..160」，
    // 地形一改那面墙就没了，这条用例跟着挂。取最长的那面竖墙，两侧各站一个点。
    const wall = MAP.obstacles
      .filter((o): o is Extract<typeof o, { shape: 'rect' }> => o.shape === 'rect' && o.h > o.w * 3)
      .sort((a, b) => b.h - a.h)[0]
    expect(wall).toBeDefined()
    const my = wall.y + wall.h / 2
    // 两侧的站位要**退到寻路认得的可通行格里**才行。直接取墙边 ±40 有可能落在
    // 旁边另一个障碍里，那时 pathTo 走的是「起点在障碍里」那条短路，只返回一个
    // 落点，用例就误判成「没绕行」。退的时候必须按 walkGrid 判而不是按连续判——
    // 连续判定说站得下的地方，量化到 32px 格之后可能整格是废的。
    const g = walkGrid(MAP)
    const free = (x: number) => {
      const c = cellOf(x, my)
      return walkable(g, c.cx, c.cy)
    }
    let left = wall.x - 40
    let right = wall.x + wall.w + 40
    while (left > 40 && !free(left)) left -= 20
    while (right < MAP.width - 40 && !free(right)) right += 20
    const p = pathTo(MAP, left, my, right, my)
    expect(p.length).toBeGreaterThan(1)
    for (const w of p) expect(blocked(MAP, w.x, w.y, 0)).toBe(false)
  })

  it('终点点在障碍上时退化到最近可通行处，而不是不动', () => {
    // 落点取第一个障碍的正中心，同样不写死坐标
    const o = MAP.obstacles[0]
    const c = o.shape === 'circle' ? { x: o.x, y: o.y } : { x: o.x + o.w / 2, y: o.y + o.h / 2 }
    // 半径要给非零：blocked 判的是「离障碍表面近于 r」，r=0 时
    // 点在矩形内部算出来的距离是 0，而 `0 < 0` 是 false
    expect(blocked(MAP, c.x, c.y, 1)).toBe(true)
    const p = pathTo(MAP, CENTER_X, CENTER_Y, c.x, c.y)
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

  it('非有限起点退化成空路径，不把坏坐标瞬移到落点', () => {
    // 坏起点经 cellOf 变成 (-1,-1)，旧实现走「起点在障碍里」那条短路，
    // 直接吐出 goal —— 等于把 NaN/Infinity 坐标的实体凭空传送到落点。
    // 宁可这一步不走，也不能给出一条从非法位置出发的路径。
    for (const bad of [NaN, Infinity, -Infinity]) {
      expect(pathTo(MAP, bad, CENTER_Y, CENTER_X, CENTER_Y)).toEqual([])
      expect(pathTo(MAP, CENTER_X, bad, CENTER_X, CENTER_Y)).toEqual([])
    }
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

describe('cellOf 非有限坐标', () => {
  it('NaN / Infinity 不产出非有限格子', () => {
    for (const bad of [NaN, Infinity, -Infinity]) {
      const c = cellOf(bad, bad)
      expect(Number.isFinite(c.cx)).toBe(true)
      expect(Number.isFinite(c.cy)).toBe(true)
    }
  })

  it('坏坐标仍被 clampToWalkable 夹到出生点，不当成合法格子', () => {
    const out = clampToWalkable(MAP, NaN, NaN)
    expect(out).toEqual({ x: MAP.spawnX, y: MAP.spawnY })
  })
})

describe('blocked 的非法输入', () => {
  it('NaN 坐标或半径当作挡住，不当作空地', () => {
    expect(blocked(MAP, NaN, 2400, 16)).toBe(true)
    expect(blocked(MAP, 2400, NaN, 16)).toBe(true)
    expect(blocked(MAP, 2400, 2400, NaN)).toBe(true)
  })

  it('负半径按 0 取，图外一点仍然挡住', () => {
    expect(blocked(MAP, -1, 2400, -5)).toBe(true)
    expect(blocked(MAP, 9601, 2400, -5)).toBe(true)
  })
})
