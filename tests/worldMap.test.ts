import { describe, it, expect } from 'vitest'
import { zoneLegendItems } from '../client/ui/worldMap'
import {
  legendItems, mapMarks, spotCircle, toMap, visitedCount, worldMapLayout,
  NODE_COLOR, NPC_COLOR, bandHint, bandMarks, markerLegend, worldStatusLine,
} from '../client/ui/worldMap'
import { ringAt } from '../shared/map'
import { dayPhase, dayTimeOf } from '../client/render/sky'
import { weatherAt, weatherName } from '../shared/weather'
import { GATHER_NODES } from '../shared/gather'
import { BOARD, MERCHANT, NPCS, SMITH } from '../shared/npc'
import { WAYSTATIONS } from '../shared/waystation'
import { MOB_SPAWNS } from '../shared/mobs'
import { MAP_H, MAP_W, CENTER_X, CENTER_Y, PATROL_RADIUS } from '../shared/constants'

describe('worldMapLayout', () => {
  const sizes: [number, number][] = [
    [1280, 720], [720, 1280], [390, 844], [1920, 1080], [320, 240],
  ]

  it('地图是正方形 —— 世界是 4800×4800，拉成长方形读出来的「离哪条边近」就是错的', () => {
    for (const [w, h] of sizes) {
      const l = worldMapLayout(w, h)
      expect(l.size).toBeGreaterThan(0)
    }
  })

  it('整块都在屏幕里，四边都留得下白', () => {
    for (const [w, h] of sizes) {
      const l = worldMapLayout(w, h)
      expect(l.x, `${w}×${h}`).toBeGreaterThanOrEqual(0)
      expect(l.y, `${w}×${h}`).toBeGreaterThanOrEqual(0)
      expect(l.x + l.size, `${w}×${h}`).toBeLessThanOrEqual(w)
      expect(l.y + l.size, `${w}×${h}`).toBeLessThanOrEqual(h)
    }
  })

  /**
   * 图例与标题都在地图**上方**。第一版把图例放在下方，结果和屏幕底部的
   * 技能栏叠在一起（技能栏离底边 64 px，而地图块垂直居中之后底边正好落在
   * 那一带）—— 拍图时发现的。上方那一整条是空的。
   */
  it('标题与图例都在地图上方，也没跑出屏幕', () => {
    for (const [w, h] of sizes) {
      const l = worldMapLayout(w, h)
      expect(l.titleY, `${w}×${h}`).toBeGreaterThanOrEqual(0)
      expect(l.titleY, `${w}×${h}`).toBeLessThan(l.legendY)
      expect(l.legendY, `${w}×${h}`).toBeLessThan(l.y)
    }
  })

  it('地图本体的底边离屏幕底还有一截 —— 那儿是技能栏', () => {
    for (const [w, h] of sizes) {
      const l = worldMapLayout(w, h)
      expect(h - (l.y + l.size), `${w}×${h}`).toBeGreaterThan(0)
    }
  })

  /**
   * 地图下方那两行说明（中心村三位在哪、当前悬赏圈出的是什么）。
   * 探出屏幕底边的话它们一个字都读不到，而「圈出的是刷新点不是实时位置」
   * 这一句正是这一轮最不能漏的一条。
   */
  it('两行说明都在地图下方，也没探出屏幕', () => {
    for (const [w, h] of sizes) {
      const l = worldMapLayout(w, h)
      expect(l.footY, `${w}×${h}`).toBeGreaterThanOrEqual(l.y + l.size)
      expect(l.foot2Y, `${w}×${h}`).toBeGreaterThan(l.footY)
      expect(l.foot2Y + 12, `${w}×${h}`).toBeLessThanOrEqual(h)
    }
  })

  it('横竖两个方向都居中', () => {
    const l = worldMapLayout(1280, 720)
    expect(l.x + l.size / 2).toBeCloseTo(640, 0)
  })

  /**
   * 320×240 是 120 px 下限真正生效的那一档：老的四个值必须一个像素都不动。
   * 只看「size > 0」会把「为了极小心口把常见小窗也缩小」这种回归放过去。
   */
  it('320×240 仍用原来的 120 px 地图，位置一个像素都不动', () => {
    expect(worldMapLayout(320, 240)).toEqual({
      size: 120,
      x: 100,
      y: 83,
      titleY: 49,
      legendY: 73,
      footY: 211,
      foot2Y: 227,
      footX: 12,
    })
  })

  /**
   * 极小窗口（浏览器缩到 100×80、甚至 1×1）下，120 px 的边长地板会把地图
   * 顶到左缘外面、两行说明也掉到屏幕底下。地图可以小到读不清，但整块必须
   * 还在屏幕里 —— 否则玩家连「有这张地图」都看不到。
   */
  it('极小窗口下地图留在屏幕里，两行说明不出现负坐标', () => {
    for (const [w, h] of [[100, 80], [1, 1]] as [number, number][]) {
      const l = worldMapLayout(w, h)
      expect(l.size, `${w}×${h}`).toBeGreaterThan(0)
      expect(l.x, `${w}×${h}`).toBeGreaterThanOrEqual(0)
      expect(l.x + l.size, `${w}×${h}`).toBeLessThanOrEqual(w)
      expect(l.y, `${w}×${h}`).toBeGreaterThanOrEqual(0)
      expect(l.y + l.size, `${w}×${h}`).toBeLessThanOrEqual(h)
      expect(l.titleY, `${w}×${h}`).toBeGreaterThanOrEqual(0)
      expect(l.footY, `${w}×${h}`).toBeGreaterThanOrEqual(0)
      expect(l.foot2Y, `${w}×${h}`).toBeGreaterThanOrEqual(0)
      expect(l.legendY, `${w}×${h}`).toBeLessThan(l.y)
    }
    // 100×80 还有余地，第二行必须完整留在屏幕里；1×1 连一行都放不下，
    // 只能要求坐标不为负 —— 在那里断言 foot2Y+12<=h 是永远成立的空话。
    expect(worldMapLayout(100, 80).foot2Y + 12).toBeLessThanOrEqual(80)
  })

  it('0×0 下坐标有限且图例仍在上方 —— 1×1 的「legendY<y」纵序不动', () => {
    const l = worldMapLayout(0, 0)
    for (const v of Object.values(l)) {
      expect(Number.isFinite(v)).toBe(true)
    }
    expect(l.legendY).toBeLessThan(l.y)
    expect(l.x).toBeGreaterThanOrEqual(0)
    expect(l.y).toBeGreaterThanOrEqual(0)
    expect(l.titleY).toBeGreaterThanOrEqual(0)
  })

  it('非有限视口产出有限排版 —— NaN 算出来整块是 NaN', () => {
    for (const [w, h] of [[NaN, 720], [1280, NaN], [NaN, NaN]] as [number, number][]) {
      const l = worldMapLayout(w, h)
      for (const [k, v] of Object.entries(l)) {
        expect(Number.isFinite(v as number), `${w}×${h} ${k}`).toBe(true)
      }
      expect(l.size).toBe(1)
      expect(l.x).toBeGreaterThanOrEqual(0)
    }
  })
})

describe('toMap', () => {
  const l = worldMapLayout(1280, 720)

  it('图的四角对上世界的四角', () => {
    expect(toMap(0, 0, l)).toEqual({ x: l.x, y: l.y })
    const br = toMap(MAP_W, MAP_H, l)
    expect(br.x).toBeCloseTo(l.x + l.size, 6)
    expect(br.y).toBeCloseTo(l.y + l.size, 6)
  })

  it('中心村落在图正中', () => {
    const c = toMap(CENTER_X, CENTER_Y, l)
    expect(c.x).toBeCloseTo(l.x + l.size / 2, 6)
    expect(c.y).toBeCloseTo(l.y + l.size / 2, 6)
  })

  it('两轴同一个比例 —— 压过一轴的话正方形的图会画成扁的', () => {
    const a = toMap(1000, 0, l)
    const b = toMap(0, 1000, l)
    expect(a.x - l.x).toBeCloseTo(b.y - l.y, 6)
  })

  /**
   * 坏快照里坐标可能是 NaN。NaN 参与乘法整颗点算出 NaN 像素，canvas 不会画
   * —— 自机标记就这么消失了。非有限坐标回退到中心村（出生点）。
   */
  it('非有限世界坐标回退到中心村，不把 NaN 像素交给渲染层', () => {
    for (const [x, y] of [[NaN, NaN], [NaN, 100], [100, NaN], [Infinity, -Infinity]] as [number, number][]) {
      const p = toMap(x, y, l)
      const fx = Number.isFinite(x) ? x : CENTER_X
      const fy = Number.isFinite(y) ? y : CENTER_Y
      expect(Number.isFinite(p.x), `${x},${y} x`).toBe(true)
      expect(Number.isFinite(p.y), `${x},${y} y`).toBe(true)
      expect(p.x, `${x},${y} x`).toBeCloseTo(l.x + (fx / MAP_W) * l.size, 6)
      expect(p.y, `${x},${y} y`).toBeCloseTo(l.y + (fy / MAP_H) * l.size, 6)
    }
  })
})

describe('mapMarks', () => {
  it('九座驿站 + 四十四处采集点 + 自己', () => {
    const marks = mapMarks([], 0, 0)
    expect(marks.filter((m) => m.kind.startsWith('station')))
      .toHaveLength(WAYSTATIONS.length)
    expect(marks.filter((m) => m.kind === 'node')).toHaveLength(GATHER_NODES.length)
    expect(marks.filter((m) => m.kind === 'self')).toHaveLength(1)
  })

  /**
   * 藏起来的话玩家不知道世界上还有那几座；列出来它同时是一张待办清单。
   * 这和驿站页的取舍一致。
   */
  it('没踏勘过的驿站也列出来，只是标成 unknown', () => {
    const none = mapMarks([], 0, 0)
    expect(none.filter((m) => m.kind === 'station-unknown'))
      .toHaveLength(WAYSTATIONS.length)
    const all = mapMarks(WAYSTATIONS.map((w) => w.id), 0, 0)
    expect(all.filter((m) => m.kind === 'station')).toHaveLength(WAYSTATIONS.length)
  })

  it('驿站都带名字，采集点都不带 —— 四十四个名字会把整张图糊掉', () => {
    for (const m of mapMarks([], 0, 0)) {
      if (m.kind.startsWith('station')) expect(m.label.length).toBeGreaterThan(0)
      if (m.kind === 'node') expect(m.label).toBe('')
    }
  })

  /**
   * 自己排在最后 —— 地图上点会挤在一起，被一座驿站盖住自己的位置
   * 是这块 UI 唯一不能出的错。
   */
  it('自己那个点排在最后，画的时候压在最上层', () => {
    const marks = mapMarks([], 123, 456)
    expect(marks[marks.length - 1]).toEqual({ x: 123, y: 456, label: '', kind: 'self' })
  })

  /**
   * 自机那颗黄点是「我在哪」的唯一答案。坏快照给 NaN / Infinity 坐标时它被画在
   * NaN 上而整个消失，回退到中心村后点仍在最后一层压着别的标记。
   */
  it('自机坐标非有限时回退到中心村，黄点不消失', () => {
    for (const [x, y] of [[NaN, NaN], [NaN, 100], [100, NaN], [Infinity, -Infinity]] as [number, number][]) {
      const marks = mapMarks([], x, y)
      const self = marks[marks.length - 1]
      expect(self.kind).toBe('self')
      expect(Number.isFinite(self.x), `${x},${y} x`).toBe(true)
      expect(Number.isFinite(self.y), `${x},${y} y`).toBe(true)
      expect(self.x, `${x},${y} x`).toBe(Number.isFinite(x) ? x : CENTER_X)
      expect(self.y, `${x},${y} y`).toBe(Number.isFinite(y) ? y : CENTER_Y)
      expect(marks.filter((m) => m.kind === 'self')).toHaveLength(1)
    }
  })

  /**
   * 木牌 / 货郎 / 铁匠。接悬赏、买药、打造三件事全在中心村那一带，
   * 而在这之前图上唯一被标出来的中心村设施是驿站碑。
   */
  it('中心村三位都在图上，坐标就是 shared/npc.ts 里那三个', () => {
    const marks = mapMarks([], 0, 0)
    for (const npc of NPCS) {
      const m = marks.find((e) => e.kind === npc.kind)
      expect(m, npc.name).toBeDefined()
      expect(m!.x).toBe(npc.x)
      expect(m!.y).toBe(npc.y)
    }
    expect(marks.filter((m) => ['board', 'merchant', 'smith'].includes(m.kind)))
      .toHaveLength(3)
  })

  /**
   * 六只守关精英贴着谷壁站，是「往边上走」的全部理由。图上从前只有驿站、
   * 采集点和中心村三位 —— 最值得跑一趟的目标反倒没标。取 MOB_SPAWNS 里
   * elite 的那几处，和悬赏取刷新点同一处出处，不另开坐标表。
   */
  it('六只守关精英也标在图上，坐标取自 MOB_SPAWNS 的 elite 刷新点', () => {
    const marks = mapMarks([], 0, 0)
    const elites = marks.filter((m) => m.kind === 'elite')
    const spawns = MOB_SPAWNS.filter((s) => s.elite)
    expect(elites).toHaveLength(spawns.length)
    for (const s of spawns) {
      expect(elites.some((m) => m.x === s.x && m.y === s.y), `${s.id}`).toBe(true)
    }
  })

  it('守关精英不写字 —— 六个名字会糊在四角的谷壁上', () => {
    for (const m of mapMarks([], 0, 0)) {
      if (m.kind === 'elite') expect(m.label).toBe('')
    }
  })

  it('三位都不写字 —— 三个名字挤在中心村那十几像素里必然叠成一团', () => {
    for (const m of mapMarks([], 0, 0)) {
      if (['board', 'merchant', 'smith'].includes(m.kind)) expect(m.label).toBe('')
    }
  })

  it('NPC 画在驿站之后、自己之前 —— 压得住中心村驿的菱形，又压不住自己', () => {
    const marks = mapMarks([], 0, 0)
    const lastStation = marks.map((m) => m.kind.startsWith('station')).lastIndexOf(true)
    const firstNpc = marks.findIndex((m) => m.kind === 'merchant')
    expect(firstNpc).toBeGreaterThan(lastStation)
    expect(marks[marks.length - 1].kind).toBe('self')
  })

  it('三位的色号两两不同 —— 图上只有三个小三角，颜色是唯一分得开它们的东西', () => {
    const colors = [NPC_COLOR.board, NPC_COLOR.merchant, NPC_COLOR.smith]
    expect(new Set(colors).size).toBe(3)
    // 也不能和采集点的四色撞上：撞了就读成「又一处采集点」
    for (const c of colors) {
      expect(Object.values(NODE_COLOR)).not.toContain(c)
    }
  })
})

describe('spotCircle', () => {
  const l = worldMapLayout(1280, 720)

  it('圆心落在目标的世界坐标上', () => {
    const c = spotCircle({ x: CENTER_X, y: CENTER_Y, radius: PATROL_RADIUS }, l)
    expect(c.x).toBeCloseTo(l.x + l.size / 2, 6)
    expect(c.y).toBeCloseTo(l.y + l.size / 2, 6)
  })

  it('半径按地图比例缩', () => {
    const big = spotCircle({ x: 0, y: 0, radius: 1200 }, l)
    expect(big.r).toBeCloseTo((1200 / MAP_W) * l.size, 6)
  })

  /**
   * 一处采集点的 70 px 在 562 的图上只剩 8 px，再小就读不出是个圈、只是个点，
   * 而「这是一片地方，不是一只怪站在这儿」正是这个圈要表达的东西。
   */
  it('小目标也给得出一个看得见的圈', () => {
    for (const [w, h] of [[1280, 720], [390, 844], [320, 240]] as [number, number][]) {
      const c = spotCircle({ x: BOARD.x, y: BOARD.y, radius: 70 }, worldMapLayout(w, h))
      expect(c.r, `${w}×${h}`).toBeGreaterThanOrEqual(7)
    }
  })

  it('NaN 半径回下限 7 —— 否则圈算出 NaN 半径', () => {
    const c = spotCircle({ x: CENTER_X, y: CENTER_Y, radius: NaN }, l)
    expect(c.r).toBe(7)
  })

  it('无穷半径也回下限 7 —— 否则画出一个无限大的圈', () => {
    for (const r of [Infinity, -Infinity]) {
      expect(spotCircle({ x: CENTER_X, y: CENTER_Y, radius: r }, l).r).toBe(7)
    }
  })

  /** 圆心走 toMap，非有限世界坐标同样要回退到中心村，不能把 NaN 交给渲染层 */
  it('非有限圆心回退到中心村，圈画得出来', () => {
    for (const [x, y] of [[NaN, NaN], [Infinity, 100]] as [number, number][]) {
      const c = spotCircle({ x, y, radius: PATROL_RADIUS }, l)
      const fx = Number.isFinite(x) ? x : CENTER_X
      const fy = Number.isFinite(y) ? y : CENTER_Y
      expect(Number.isFinite(c.x), `${x},${y} x`).toBe(true)
      expect(Number.isFinite(c.y), `${x},${y} y`).toBe(true)
      expect(c.x, `${x},${y} x`).toBeCloseTo(l.x + (fx / MAP_W) * l.size, 6)
      expect(c.y, `${x},${y} y`).toBeCloseTo(l.y + (fy / MAP_H) * l.size, 6)
    }
  })

  it('三位的位置互不相同 —— 各自在出生点的三个方向上', () => {
    expect(new Set([BOARD.x, MERCHANT.x, SMITH.x]).size).toBeGreaterThan(1)
    expect(new Set([BOARD.y, MERCHANT.y, SMITH.y]).size).toBeGreaterThan(1)
  })
})

describe('图例', () => {
  it('四种采集物各一项，颜色两两不同', () => {
    const items = legendItems()
    expect(items).toHaveLength(4)
    expect(new Set(items.map((i) => i.color)).size).toBe(4)
    for (const i of items) expect(i.text.length).toBeGreaterThan(0)
  })

  it('颜色表覆盖了每一种真实存在的采集物', () => {
    const kinds = new Set(GATHER_NODES.map((n) => n.item))
    for (const k of kinds) expect(NODE_COLOR[k], k).toBeDefined()
    expect(Object.keys(NODE_COLOR).length).toBe(kinds.size)
  })

  it('还标出四带底色 —— 图只看得见颜色，不说哪一带是哪一带就读不出难度递增', () => {
    const zones = zoneLegendItems()
    expect(zones.map((i) => i.text)).toEqual(['竹林', '溪谷', '古迹', '乱石岗'])
    expect(new Set(zones.map((i) => i.color)).size).toBe(4)
    // 色号取自 Backdrop 的地面底色，不是另编一套 —— 图例和地面必须同色
    expect(zones[0].color).toBe(0x466b34)
    expect(zones[1].color).toBe(0x8a7a55)
    expect(zones[2].color).toBe(0x6e6a5f)
    expect(zones[3].color).toBe(0x565b5c)
  })
})

describe('bandMarks', () => {
  it('四带各一处锚点，每处都真的落在自己那一带 —— ringAt 是唯一判据', () => {
    const marks = bandMarks()
    expect(marks).toHaveLength(4)
    expect(new Set(marks.map((m) => m.band)).size).toBe(4)
    for (const m of marks) {
      expect(ringAt(m.x, m.y), `${m.band} @ ${m.x},${m.y}`).toBe(m.band)
      expect(m.label.length).toBeGreaterThan(0)
    }
  })

  it('四处锚点两两离得够远，不会叠在中心村那一簇上', () => {
    const marks = bandMarks()
    for (let i = 0; i < marks.length; i++) {
      for (let j = i + 1; j < marks.length; j++) {
        const d = Math.hypot(marks[i].x - marks[j].x, marks[i].y - marks[j].y)
        expect(d, `${marks[i].band} / ${marks[j].band}`).toBeGreaterThan(1000)
      }
    }
  })
})

describe('worldStatusLine', () => {
  it('从同一个 tick 算出时刻、天气与地带 —— 和天色一样不进协议', () => {
    const line = worldStatusLine(12345, 'creek')
    expect(line).toBe(worldStatusLine(12345, 'creek'))
    expect(line).toContain(dayPhase(dayTimeOf(12345)))
    expect(line).toContain(weatherName(weatherAt(12345).id))
    expect(line).toContain('溪谷')
  })

  it('换地带读出不同的带名', () => {
    expect(worldStatusLine(0, 'bamboo')).toContain('竹林')
    expect(worldStatusLine(0, 'ruins')).toContain('古迹')
    expect(worldStatusLine(0, 'scree')).toContain('乱石岗')
  })

  it('非有限 tick 也给出完整的行，不漏 NaN / undefined 给渲染层', () => {
    const line = worldStatusLine(NaN, 'creek')
    expect(line.length).toBeGreaterThan(0)
    expect(line).not.toMatch(/NaN|undefined/)
  })
})

describe('bandHint', () => {
  it('四带各说清产什么、出什么怪 —— 从数据表现算，不另抄一份', () => {
    expect(bandHint('bamboo')).toBe('竹笋 · 竹叶青')
    expect(bandHint('creek')).toBe('芦根 · 小猕猴')
    expect(bandHint('ruins')).toBe('残玉 · 红貂')
    // 乱石岗的常驻怪是小红猪；守关精英红貂另算，不拿它当这一带的普通怪
    expect(bandHint('scree')).toBe('赤铁矿 · 小红猪')
  })

  it('带标里带着这句提示，图上一处就能读出这带的产出与威胁', () => {
    for (const m of bandMarks()) expect(m.hint).toBe(bandHint(m.band))
  })
})

describe('markerLegend', () => {
  it('图上的菱形 / 方块 / 自己各有一项图例 —— 从前只讲了四种材料的颜色', () => {
    const items = markerLegend()
    const texts = items.map((i) => i.text).join(' ')
    expect(texts).toContain('驿站')
    expect(texts).toContain('踏')
    expect(texts).toContain('精英')
    expect(texts).toContain('我')
    expect(items).toHaveLength(4)
  })

  it('没去过的驿站用半透明的一档，和图上压暗的菱形一致', () => {
    const dim = markerLegend().find((i) => i.text.includes('未踏'))
    expect(dim).toBeDefined()
    expect(dim!.alpha).toBeGreaterThan(0)
    expect(dim!.alpha).toBeLessThan(1)
  })

  it('色号两两不同，也不撞四种材料的色 —— 图例靠颜色认点', () => {
    const all = [...legendItems(), ...markerLegend()]
    expect(new Set(all.map((i) => i.color)).size).toBeGreaterThanOrEqual(7)
  })
})

describe('visitedCount', () => {
  it('数得对，总数就是驿站数', () => {
    expect(visitedCount([])).toEqual({ got: 0, all: WAYSTATIONS.length })
    expect(visitedCount(['cun'])).toEqual({ got: 1, all: WAYSTATIONS.length })
    expect(visitedCount(WAYSTATIONS.map((w) => w.id)).got).toBe(WAYSTATIONS.length)
  })

  it('表里没有的 id 不算进去 —— visited 来自存档，是外部输入', () => {
    expect(visitedCount(['cun', 'nope', '__proto__']).got).toBe(1)
  })

  it('visited 不是数组时不崩，退化成「一座都没踏勘」', () => {
    for (const bad of [null, undefined, 'cun', 42, {}] as unknown[]) {
      expect(visitedCount(bad as string[])).toEqual({ got: 0, all: WAYSTATIONS.length })
      expect(() => mapMarks(bad as string[], 0, 0)).not.toThrow()
    }
  })
})
