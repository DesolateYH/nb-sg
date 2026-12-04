import { describe, expect, it } from 'vitest'
import {
  HOMESTEAD_PREVIEW_AT, homesteadPreviewAnchor, homesteadPreviewCaption, homesteadPreviewFestivalKey,
  homesteadPreviewFestivalLine, homesteadPreviewLayout, homesteadPreviewSeasonLine, homesteadPreviewSize,
} from '../client/ui/homesteadPreview'
import { festivalAt } from '../shared/festival'

/**
 * 数据流守门：家园地基预览的文案行。GameScene 进场时把 homesteadPreviewLayout()
 * 的结果原样喂给 Caption / Size / Anchor，节令行则拿 this.lastTick（快照里的 tick）。
 * 这里断言：演示布局确实五栋都摆上了（place 失败会静默退化成空布局），每一行
 * 都拿到非空的值，节令行随 tick 真的变化。
 */

const PLANNED = ['zhuzhai', 'cangku', 'keshe', 'liangtian', 'shiliu']

describe('家园地基预览：演示布局与说明行的输入', () => {
  it('演示布局五栋全部摆上，不会因 place 失败退化成空布局', () => {
    const layout = homesteadPreviewLayout()
    expect(layout.buildings.map((b) => b.id).sort()).toEqual([...PLANNED].sort())
  })

  it('说明行依次为迎客 / 繁荣 / 升级 / 产出，每行都有实际内容', () => {
    const lines = homesteadPreviewCaption(homesteadPreviewLayout())
    expect(lines).toHaveLength(4)
    expect(lines[0]).toMatch(/^迎客：\S+/)
    expect(lines[1]).toMatch(/^繁荣：[■□]+$/)
    expect(lines[1]).toContain('■')
    expect(lines[2]).toMatch(/^升级：还需 [1-9]\d* 五铢（\d+ 栋可升）$/)
    expect(lines[3]).toMatch(/每 \d+ 秒出 \d+ 份/)
  })

  it('布局为空时，升级行退化为「暂无可升建筑」，繁荣行全空格', () => {
    const lines = homesteadPreviewCaption({ buildings: [], expansions: 0 })
    expect(lines[0]).toMatch(/^迎客：\S+/)
    expect(lines[1]).toBe('繁荣：□□□□□')
    expect(lines[2]).toBe('升级：暂无可升建筑')
    expect(lines).toHaveLength(3)
  })

  it('外接框与锚点都由同一份布局算出，尺寸为正', () => {
    const layout = homesteadPreviewLayout()
    const size = homesteadPreviewSize(layout)
    expect(size.w).toBeGreaterThan(0)
    expect(size.h).toBeGreaterThan(0)
    const at = homesteadPreviewAnchor(layout, HOMESTEAD_PREVIEW_AT.x, HOMESTEAD_PREVIEW_AT.y)
    expect(at.x).toBe(HOMESTEAD_PREVIEW_AT.x - size.w / 2)
    expect(at.y).toBe(HOMESTEAD_PREVIEW_AT.y - size.h / 2)
  })

  it('节令行随 tick 换季而变化，且每行非空', () => {
    const layout = homesteadPreviewLayout()
    const seen = new Set<string>()
    for (let tick = 0; tick < 400000; tick += 2000) {
      const line = homesteadPreviewSeasonLine(layout, tick)
      expect(line).toMatch(/季/)
      seen.add(line.split(' · ')[0])
    }
    expect(seen.size).toBeGreaterThanOrEqual(2)
  })

  it('节令活动行：活动期间 key 与文案都非空；空档时两者皆为空串', () => {
    let active: number | null = null
    let idle: number | null = null
    for (let tick = 0; tick < 400000 && (active === null || idle === null); tick += 50) {
      if (active === null && festivalAt(tick) !== null) active = tick
      if (idle === null && festivalAt(tick) === null) idle = tick
    }
    expect(active).not.toBeNull()
    expect(idle).not.toBeNull()
    expect(homesteadPreviewFestivalKey(active!)).not.toBe('')
    expect(homesteadPreviewFestivalLine(active!)).toMatch(/ · /)
    expect(homesteadPreviewFestivalKey(idle!)).toBe('')
    expect(homesteadPreviewFestivalLine(idle!)).toBe('')
  })
})
