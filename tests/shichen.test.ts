import { describe, it, expect } from 'vitest'
import { shichenAt, shichenText, shichenProgress, SHICHEN, TICKS_PER_SHICHEN } from '../shared/world/shichen'
import { TICK_RATE, DAY_LENGTH_S } from '../shared/constants'

describe('shichen — 十二时辰叙事', () => {
  it('十二时辰一轮，每辰 40 秒（480/12）', () => {
    expect(SHICHEN.length).toBe(12)
    expect(TICKS_PER_SHICHEN).toBe((DAY_LENGTH_S / 12) * TICK_RATE)
  })

  it('tick 0 是子时，跨过一辰换下一个', () => {
    expect(shichenAt(0).name).toBe('子时')
    expect(shichenAt(TICKS_PER_SHICHEN).name).toBe('丑时')
    expect(shichenAt(TICKS_PER_SHICHEN * 11).name).toBe('亥时')
    expect(shichenAt(TICKS_PER_SHICHEN * 12).name).toBe('子时')
  })

  it('昼夜属性与名字一致：子夜是夜、午时是昼', () => {
    expect(shichenAt(0).isNight).toBe(true)
    expect(shichenAt(TICKS_PER_SHICHEN * 6).isNight).toBe(false)
  })

  it('文案非空且随时辰不同', () => {
    expect(shichenText(0).length).toBeGreaterThan(0)
    expect(new Set(SHICHEN.map((s) => s.flavor)).size).toBe(12)
  })

  it('progress 给出当前辰与剩余秒数', () => {
    const p = shichenProgress(10)
    expect(p.index).toBe(0)
    expect(p.remainS).toBeGreaterThan(0)
    expect(p.text).toContain('/')
  })

  it('坏 tick 不抛错并回退到子时', () => {
    expect(shichenAt(NaN).name).toBe('子时')
    expect(shichenAt(-100).name).toBe('子时')
    expect(shichenAt(Infinity).name).toBe('子时')
    expect(shichenAt(1.9).name).toBe('子时')
    expect(shichenProgress(NaN).index).toBe(0)
  })
})
