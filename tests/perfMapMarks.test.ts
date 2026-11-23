import { describe, it, expect } from 'vitest'
import { mapMarks } from '../client/ui/worldMap'
import { WAYSTATIONS } from '../shared/waystation'

/**
 * 性能：mapMarks 每帧为 44 处采集点 + 6 只精英 + 3 个 NPC 重建 53 个纯静态标记。
 * 这些标记的坐标/文案都是静态的，读取方（worldMapView）只读不改，
 * 改为模块加载时建一次、每次复用同一批对象，只新建随 visited / 位置变化的那几项。
 */
describe('mapMarks 静态段复用', () => {
  it('静态采集/精英/NPC 标记跨调用复用同一批对象', () => {
    const a = mapMarks([], 0, 0)
    const b = mapMarks([], 100, 200)
    expect(a[0]).toBe(b[0]) // 第一项是采集点
    expect(a.at(-1)).not.toBe(b.at(-1)) // 自己那一项仍随坐标新建
    expect(a.length).toBeGreaterThan(50)
  })

  it('驿站点亮状态仍随 visited 变化', () => {
    const none = mapMarks([], 0, 0)
    const all = mapMarks(WAYSTATIONS.map((w) => w.id), 0, 0)
    expect(none.filter((m) => m.kind === 'station').length).toBe(0)
    expect(all.filter((m) => m.kind === 'station').length).toBe(WAYSTATIONS.length)
  })
})
