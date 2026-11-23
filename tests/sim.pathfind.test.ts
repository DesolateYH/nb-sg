import { describe, it, expect } from 'vitest'
import {
  aStar, inBounds, lineOfSight, nearestWalkable, walkable, type Grid,
} from '../shared/pathfind'

/** 用 ASCII 画网格：'#' 是障碍，其余可通行。行等长 */
function mkGrid(rows: string[]): Grid {
  const h = rows.length
  const w = rows[0].length
  const cells = new Uint8Array(w * h)
  rows.forEach((row, y) => {
    expect(row.length).toBe(w)
    for (let x = 0; x < w; x++) cells[y * w + x] = row[x] === '#' ? 0 : 1
  })
  return { w, h, cells }
}

/** 仓库既有的确定式伪随机（见 client/render/Sprites.ts），测试要可复现 */
function makeRng(seed: number): () => number {
  let s = seed >>> 0
  return () => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0
    return s / 4294967296
  }
}

function randomGrid(w: number, h: number, seed: number, density: number): Grid {
  const rng = makeRng(seed)
  const cells = new Uint8Array(w * h).fill(1)
  for (let i = 0; i < w * h; i++) if (rng() < density) cells[i] = 0
  return { w, h, cells }
}

describe('aStar 确定性', () => {
  it('同一组起终点两次独立调用的输出数组严格相等', () => {
    const g = randomGrid(60, 60, 20260820, 0.18)
    const rng = makeRng(7)
    let compared = 0
    for (let i = 0; i < 200; i++) {
      const sx = Math.floor(rng() * g.w)
      const sy = Math.floor(rng() * g.h)
      const tx = Math.floor(rng() * g.w)
      const ty = Math.floor(rng() * g.h)
      if (!walkable(g, sx, sy) || !walkable(g, tx, ty)) continue
      const a = aStar(g, sx, sy, tx, ty)
      const b = aStar(g, sx, sy, tx, ty)
      expect(b).toEqual(a)
      compared++
    }
    // 别让 continue 把整条测试掏空
    expect(compared).toBeGreaterThan(100)
  })
})

describe('inBounds / walkable —— 越界坐标', () => {
  /**
   * cells 是摊平的一维数组（cy * w + cx）。cx 为负时，`cy * w + cx` 完全
   * 可能落回数组的合法下标范围（比如 cx=-1, cy=1 算出 w-1，恰好是上一行
   * 最后一格的下标）——如果 inBounds 漏判，walkable 会悄悄读到「隔壁那格」
   * 而不是报错或返回 false，寻路会在地图边缘认错可通行性。
   */
  it('负坐标与超出 w/h 一律判越界，且不会折返读到别的格子', () => {
    const g = mkGrid(['..', '.#'])
    expect(inBounds(g, -1, 0)).toBe(false)
    expect(inBounds(g, 0, -1)).toBe(false)
    expect(inBounds(g, g.w, 0)).toBe(false)
    expect(inBounds(g, 0, g.h)).toBe(false)
    // (-1, 1) 折算的下标是 1*2-1=1，那正是 (1,0) 的下标、是可通行的一格；
    // 越界判断必须在读数组之前短路，不能读出这一格的 true
    expect(walkable(g, -1, 1)).toBe(false)
  })

  it('网格四角与最后一行/列的合法坐标判在界内', () => {
    const g = mkGrid(['..', '.#'])
    expect(inBounds(g, 0, 0)).toBe(true)
    expect(inBounds(g, g.w - 1, g.h - 1)).toBe(true)
  })
})

describe('aStar 路径合法性', () => {
  const g = mkGrid([
    '..........',
    '..........',
    '..#####...',
    '....#.....',
    '....#.....',
    '....#.....',
    '..........',
    '..........',
  ])

  it('路径每一格可通行、逐格相邻、末格是终点、不含起点', () => {
    const path = aStar(g, 0, 4, 9, 4)
    expect(path.length).toBeGreaterThan(0)
    expect(path[path.length - 1]).toEqual({ cx: 9, cy: 4 })
    expect(path[0]).not.toEqual({ cx: 0, cy: 4 })
    let px = 0
    let py = 4
    for (const c of path) {
      expect(walkable(g, c.cx, c.cy)).toBe(true)
      expect(Math.max(Math.abs(c.cx - px), Math.abs(c.cy - py))).toBe(1)
      px = c.cx
      py = c.cy
    }
  })

  it('绕过 L 形墙而不穿墙', () => {
    const path = aStar(g, 0, 4, 9, 4)
    for (const c of path) expect(g.cells[c.cy * g.w + c.cx]).toBe(1)
    // 竖墙在 x=4、y=3..5，横墙在 y=2、x=2..6；必须从下方绕
    expect(path.some((c) => c.cy >= 6)).toBe(true)
  })

  it('不斜穿墙角：每一步对角移动的两个相邻正交格都可通行', () => {
    const corner = mkGrid([
      '....',
      '.#..',
      '..#.',
      '....',
    ])
    const path = aStar(corner, 1, 2, 2, 1)
    let px = 1
    let py = 2
    for (const c of path) {
      if (c.cx !== px && c.cy !== py) {
        expect(walkable(corner, c.cx, py)).toBe(true)
        expect(walkable(corner, px, c.cy)).toBe(true)
      }
      px = c.cx
      py = c.cy
    }
  })
})

describe('aStar 退化情形', () => {
  it('起终点同格返回空路径', () => {
    const g = mkGrid(['...', '...', '...'])
    expect(aStar(g, 1, 1, 1, 1)).toEqual([])
  })

  it('终点是障碍返回空路径（由调用方先做 nearestWalkable）', () => {
    const g = mkGrid(['...', '.#.', '...'])
    expect(aStar(g, 0, 0, 1, 1)).toEqual([])
  })

  it('起点被围死返回空路径且不超时', () => {
    const g = mkGrid([
      '#####',
      '#.###',
      '#####',
      '.....',
      '.....',
    ])
    expect(aStar(g, 1, 1, 4, 4)).toEqual([])
  })

  it('越界坐标返回空路径', () => {
    const g = mkGrid(['...', '...', '...'])
    expect(aStar(g, -1, 0, 2, 2)).toEqual([])
    expect(aStar(g, 0, 0, 3, 0)).toEqual([])
  })
})

describe('nearestWalkable', () => {
  it('本身可通行时原样返回', () => {
    const g = mkGrid(['...', '...', '...'])
    expect(nearestWalkable(g, 1, 1)).toEqual({ cx: 1, cy: 1 })
  })

  it('落在障碍里时给出最近的可通行格', () => {
    const g = mkGrid([
      '.....',
      '.###.',
      '.###.',
      '.###.',
      '.....',
    ])
    const n = nearestWalkable(g, 2, 2)!
    expect(walkable(g, n.cx, n.cy)).toBe(true)
    // 3×3 实心块的中心到四周任一空格的切比雪夫距离都是 2
    expect(Math.max(Math.abs(n.cx - 2), Math.abs(n.cy - 2))).toBe(2)
  })

  it('整张图都是障碍时返回 null', () => {
    expect(nearestWalkable(mkGrid(['##', '##']), 0, 0)).toBeNull()
  })

  it('同输入两次调用结果相同', () => {
    const g = randomGrid(40, 40, 99, 0.5)
    for (let i = 0; i < 50; i++) {
      const cx = i % 40
      const cy = (i * 7) % 40
      expect(nearestWalkable(g, cx, cy)).toEqual(nearestWalkable(g, cx, cy))
    }
  })

  /**
   * 小数格坐标折算出的下标也是小数：Uint8Array 记不住小数下标（读写都是
   * no-op），seen 形同虚设。5 宽网格下 (1.5,1.5) 恰好折算成整数下标 9，
   * 于是未修时 walkable 直接把小数坐标当格子返回；而 4 宽网格下同一坐标
   * 折算成小数下标，seen 永远读不到 true，BFS 队列无限增长到挂死（同步
   * 死循环会卡住 vitest 自身的事件循环，无法在进程内安全测，故这里钉住
   * 同一个根因的快 manifestation：结果必须是整数格）。
   */
  it('小数格坐标先落到整数格，不能把小数坐标当格子返回', () => {
    const g: Grid = { w: 5, h: 5, cells: new Uint8Array(25).fill(1) }
    const n = nearestWalkable(g, 1.5, 1.5)
    expect(n).not.toBeNull()
    expect(Number.isInteger(n!.cx)).toBe(true)
    expect(Number.isInteger(n!.cy)).toBe(true)
    expect(n).toEqual({ cx: 1, cy: 1 })
  })
})

describe('lineOfSight', () => {
  it('空旷直线可见', () => {
    const g = mkGrid(['.....', '.....', '.....'])
    expect(lineOfSight(g, 0, 1, 4, 1)).toBe(true)
  })

  it('中间有障碍不可见', () => {
    const g = mkGrid(['.....', '..#..', '.....'])
    expect(lineOfSight(g, 0, 1, 4, 1)).toBe(false)
  })

  it('斜向穿过墙角缝隙不算可见', () => {
    const g = mkGrid([
      '...',
      '.#.',
      '#..',
    ])
    expect(lineOfSight(g, 0, 2, 2, 0)).toBe(false)
  })

  it('自己看自己可见；起点是障碍不可见', () => {
    const g = mkGrid(['..', '.#'])
    expect(lineOfSight(g, 0, 0, 0, 0)).toBe(true)
    expect(lineOfSight(g, 1, 1, 0, 0)).toBe(false)
  })
})
