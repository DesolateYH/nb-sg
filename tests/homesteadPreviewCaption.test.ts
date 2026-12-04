import { describe, it, expect } from 'vitest'
import { readFileSync } from 'node:fs'
import {
  homesteadPreviewCaption, homesteadPreviewLayout, homesteadPreviewSeasonIndex,
  homesteadPreviewSeasonLine, homesteadPreviewFestivalKey, homesteadPreviewFestivalLine,
} from '../client/ui/homesteadPreview'
import { prosperity } from '../shared/homestead/expansion'
import { prosperityBar } from '../shared/homestead/prosperityBar'
import { producerLine } from '../shared/homestead/producerLine'
import { seasonGuideLine } from '../shared/homestead/seasonGuide'
import { TICKS_PER_SEASON } from '../shared/world/season'
import { TICK_RATE } from '../shared/constants'
import { FESTIVAL } from '../shared/festival'
import { homesteadFestivalTip } from '../shared/homestead/festivalTip'
import { upgradeBudget } from '../shared/homestead/upgradeBudget'
import { WELCOME_TIERS } from '../shared/homestead/welcome'

describe('家园地基预览的说明行', () => {
  it('演示布局给出至少一行，每行非空字符串', () => {
    const lines = homesteadPreviewCaption(homesteadPreviewLayout())
    expect(lines.length).toBeGreaterThan(0)
    for (const line of lines) {
      expect(typeof line).toBe('string')
      expect(line.length).toBeGreaterThan(0)
    }
  })

  it('第一行是访客迎客语，取自 welcome 的某一档', () => {
    const first = homesteadPreviewCaption(homesteadPreviewLayout())[0]
    expect(first.startsWith('迎客：')).toBe(true)
    const said = first.slice('迎客：'.length)
    expect(WELCOME_TIERS.map((t) => t.text)).toContain(said)
  })

  it('空布局也不抛错，第一行仍是最低档迎客语', () => {
    const lines = homesteadPreviewCaption(null)
    expect(lines[0]).toBe(`迎客：${WELCOME_TIERS[0].text}`)
  })

  it('第二行是繁荣小条：按真实繁荣度填格，演示布局至少有一格实心', () => {
    const demo = homesteadPreviewLayout()
    const lines = homesteadPreviewCaption(demo)
    expect(lines[1]).toBe(`繁荣：${prosperityBar(prosperity(demo))}`)
    expect(lines[1]).toMatch(/^繁荣：[■□]{5}$/)
    expect(lines[1]).toContain('■')
    expect(homesteadPreviewCaption(null)[1]).toBe('繁荣：□□□□□')
  })

  it('第三行是升级预算：演示布局给出总价与栋数，空布局写暂无可升建筑', () => {
    const demo = homesteadPreviewLayout()
    const budget = upgradeBudget(demo)
    expect(budget.count).toBeGreaterThan(0)
    expect(homesteadPreviewCaption(demo)[2]).toBe(`升级：还需 ${budget.total} 五铢（${budget.count} 栋可升）`)
    expect(homesteadPreviewCaption(null)[2]).toBe('升级：暂无可升建筑')
  })

  it('第四行是第一栋产出建筑的基础产出（中性加成），空布局不给这一行', () => {
    const demo = homesteadPreviewLayout()
    const liangtian = demo.buildings.find((b) => b.id === 'liangtian')
    expect(liangtian).toBeDefined()
    const want = producerLine(liangtian, 1000, 1000)
    expect(want).toMatch(/^良田每 \d+ 秒出 \d+ 份/)
    expect(homesteadPreviewCaption(demo)[3]).toBe(want)
    expect(homesteadPreviewCaption(null)).toHaveLength(3)
  })

  it('季节下标由世界 tick 现算，一季 = TICKS_PER_SEASON，四季回绕', () => {
    expect(homesteadPreviewSeasonIndex(0)).toBe(0)
    expect(homesteadPreviewSeasonIndex(TICKS_PER_SEASON)).toBe(1)
    expect(homesteadPreviewSeasonIndex(4 * TICKS_PER_SEASON)).toBe(0)
    expect(homesteadPreviewSeasonIndex(Number.NaN)).toBe(0)
  })

  it('节令行就是 seasonGuideLine 对当前季的拼装', () => {
    const demo = homesteadPreviewLayout()
    const idx = homesteadPreviewSeasonIndex(TICKS_PER_SEASON)
    expect(homesteadPreviewSeasonLine(demo, TICKS_PER_SEASON)).toBe(seasonGuideLine(demo, idx))
    expect(homesteadPreviewSeasonLine(demo, 0)).toMatch(/^春季 · /)
  })

  it('节令提示：限时活动期间给「活动名 · 建议」，空档给空串，key 只随活动 id 变', () => {
    const SLOT_TICKS = FESTIVAL.slotS * TICK_RATE
    const tip = homesteadFestivalTip(0)
    expect(tip).not.toBeNull()
    expect(homesteadPreviewFestivalKey(0)).toBe('doubleExp')
    expect(homesteadPreviewFestivalLine(0)).toBe(`${tip!.name} · ${tip!.tip}`)
    // 第二个槽是空档
    expect(homesteadPreviewFestivalKey(SLOT_TICKS)).toBe('')
    expect(homesteadPreviewFestivalLine(SLOT_TICKS)).toBe('')
  })

  it('GameScene 真的把说明行画在家园标签下面', () => {
    const src = readFileSync(new URL('../client/scenes/GameScene.ts', import.meta.url), 'utf8')
    expect(src).toContain('homesteadPreviewCaption(')
    expect(src).toContain('homesteadPreviewCaption,')
    // 节令行随 tick 换季重写：GameScene 的每帧环境更新里要比对季节下标
    expect(src).toContain('homesteadPreviewSeasonIndex(this.lastTick)')
    // 节令提示同理：活动开始 / 结束时重写，空档也要清掉上一条
    expect(src).toContain('homesteadPreviewFestivalKey(this.lastTick)')
  })
})
