import { describe, it, expect } from 'vitest'
import { legendOf, legendUnlocked, legendAlbum, nextLegendHint } from '../shared/world/landmarkLegend'
import { LANDMARKS } from '../shared/world/landmarks'

describe('landmarkLegend — 地标传说解锁', () => {
  it('八处地标各有一段传说，标题正文非空', () => {
    for (const l of LANDMARKS) {
      const legend = legendOf(l.id)
      expect(legend).not.toBeNull()
      expect(legend!.title.length).toBeGreaterThan(0)
      expect(legend!.text.length).toBeGreaterThan(0)
    }
  })

  it('未知 id 与原型键查不到', () => {
    expect(legendOf('nope')).toBeNull()
    expect(legendOf('toString')).toBeNull()
    expect(legendOf(42)).toBeNull()
  })

  it('踏勘列表只认真地标 id，不认真空或假 id', () => {
    expect(legendUnlocked(['lm-wangzhu'], 'lm-wangzhu')).toBe(true)
    expect(legendUnlocked(['nope'], 'lm-wangzhu')).toBe(false)
    expect(legendUnlocked(null as never, 'lm-wangzhu')).toBe(false)
    expect(legendUnlocked(['lm-wangzhu'], 'toString')).toBe(false)
  })

  it('相册按踏勘列表生成，重复 id 不重复入选', () => {
    const album = legendAlbum(['lm-wangzhu', 'lm-wangzhu', 'nope', 'lm-tingxi'])
    expect(album.length).toBe(2)
    expect(album.map((a) => a.id)).toContain('lm-wangzhu')
  })

  it('下一处提示指向未解锁地标，全解锁后返回空串', () => {
    const hint = nextLegendHint([])
    expect(hint.length).toBeGreaterThan(0)
    const ids = LANDMARKS.map((l) => l.id)
    expect(nextLegendHint(ids)).toBe('')
  })
})
