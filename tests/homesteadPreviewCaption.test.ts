import { describe, it, expect } from 'vitest'
import { readFileSync } from 'node:fs'
import {
  homesteadPreviewCaption, homesteadPreviewLayout,
} from '../client/ui/homesteadPreview'
import { prosperity } from '../shared/homestead/expansion'
import { prosperityBar } from '../shared/homestead/prosperityBar'
import { producerLine } from '../shared/homestead/producerLine'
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

  it('GameScene 真的把说明行画在家园标签下面', () => {
    const src = readFileSync(new URL('../client/scenes/GameScene.ts', import.meta.url), 'utf8')
    expect(src).toContain('homesteadPreviewCaption(')
    expect(src).toContain('homesteadPreviewCaption,')
  })
})
