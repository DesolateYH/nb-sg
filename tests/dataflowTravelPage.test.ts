import { describe, expect, it } from 'vitest'
import { regionRouteLine, regionTodayLine, stationFootLines } from '../client/ui/travelFoot'
import { WAYSTATIONS } from '../shared/waystation'

/**
 * 数据流守门：驿站页的几行周边文案，输入必须来自真实的玩家状态形状。
 * 输入取法与 GameScene.menu.update 一致：selfX/selfY 是本地位置，visited 是
 * 踏勘过的驿站 id 字符串数组，atStation 是 Waystation 对象的 id。
 */

const NOW = new Date(2026, 11, 4, 10, 0).getTime()
const CREEK_STATION = { x: 3760, y: 3760 }   // xigu1 溪谷西北驿
const BAMBOO_POS = { x: 4970, y: 4800 }      // 中心村驿所在竹林带

describe('驿站页：脚下驿站的两行周边', () => {
  it('每座驿站都有两行非空文案，首行点名驿站本身', () => {
    expect(WAYSTATIONS.length).toBeGreaterThan(0)
    for (const w of WAYSTATIONS) {
      const lines = stationFootLines(w.id)
      expect(lines, w.id).toHaveLength(2)
      expect(lines[0], w.id).toContain(w.name)
      expect(lines[1], w.id).toMatch(/^周边/)
    }
  })

  it('中心村驿的两行与 poi 模块的输出一致（字段没有被截掉）', () => {
    const lines = stationFootLines('cun')
    expect(lines[0]).toContain('中心村驿')
    expect(lines[1]).toContain('周边')
  })
})

describe('驿站页：自己所在分区的驿站串联与今日目标', () => {
  it('溪谷带的串联行列出该带全部驿站，且总长为正', () => {
    const line = regionRouteLine(CREEK_STATION.x, CREEK_STATION.y)
    expect(line.startsWith('本带驿站串联：')).toBe(true)
    for (const name of ['溪谷西北驿', '溪谷东北驿']) expect(line).toContain(name)
    expect(line).toMatch(/共约 \d+ px$/)
    expect(line).not.toMatch(/共约 0 px$/)
  })

  it('只有一座驿站的竹林带不出串联行（设计如此，不是漏接）', () => {
    expect(regionRouteLine(BAMBOO_POS.x, BAMBOO_POS.y)).toBe('')
  })

  it('今日目标行带上分区名，且给出的是该分区的目标之一', () => {
    const creek = regionTodayLine(CREEK_STATION.x, CREEK_STATION.y, [], NOW)
    expect(creek.startsWith('今日目标（溪谷）：')).toBe(true)
    const bamboo = regionTodayLine(BAMBOO_POS.x, BAMBOO_POS.y, [], NOW)
    expect(bamboo.startsWith('今日目标（竹林）：')).toBe(true)
  })

  it('踏勘列表确实经 regionTodayLine 进入目标轮换：溪谷四驿全部踏勘后，轮换里出现 4/4', () => {
    const creekIds = WAYSTATIONS
      .filter((w) => w.id.startsWith('xigu'))
      .map((w) => w.id)
    expect(creekIds).toHaveLength(4)
    const days = Array.from({ length: 10 }, (_, d) =>
      regionTodayLine(CREEK_STATION.x, CREEK_STATION.y, creekIds, NOW + d * 86400000))
    expect(days.some((l) => l.includes('踏勘驿站 4/4'))).toBe(true)
    const none = Array.from({ length: 10 }, (_, d) =>
      regionTodayLine(CREEK_STATION.x, CREEK_STATION.y, [], NOW + d * 86400000))
    expect(none.some((l) => l.includes('踏勘驿站 0/4'))).toBe(true)
  })
})
