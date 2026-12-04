import { describe, it, expect } from 'vitest'
import { readFileSync } from 'node:fs'
import {
  homesteadPreviewCaption, homesteadPreviewLayout,
} from '../client/ui/homesteadPreview'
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

  it('空布局也不抛错，仍给出最低档迎客语', () => {
    const lines = homesteadPreviewCaption(null)
    expect(lines).toEqual([`迎客：${WELCOME_TIERS[0].text}`])
  })

  it('GameScene 真的把说明行画在家园标签下面', () => {
    const src = readFileSync(new URL('../client/scenes/GameScene.ts', import.meta.url), 'utf8')
    expect(src).toContain('homesteadPreviewCaption(')
    expect(src).toContain('homesteadPreviewCaption,')
  })
})
