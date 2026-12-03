import { describe, it, expect } from 'vitest'
import { petCareAdvice } from '../shared/petCareAdvice'
import { petMoodOf } from '../shared/petMood'

describe('petCareAdvice 宠物照料建议', () => {
  it('饿的时候第一句话是先喂食', () => {
    const a = petCareAdvice(0, 900)
    expect(a.mood).toBe('hungry')
    expect(a.action).toBe('feed')
    expect(a.text).toContain('吃')
  })

  it('饿优先于亲密度：饱腹低时即使亲密度低也先喂食', () => {
    expect(petCareAdvice(10, 0).action).toBe('feed')
  })

  it('吃饱且亲密度高时不催促，action 为 none', () => {
    const a = petCareAdvice(80, 500)
    expect(a.mood).toBe('happy')
    expect(a.action).toBe('none')
  })

  it('怕生时建议多陪它出战', () => {
    const a = petCareAdvice(80, 50)
    expect(a.mood).toBe('sad')
    expect(a.action).toBe('play')
    expect(a.text).toContain('出战')
  })

  it('平静心情下也建议陪玩', () => {
    const a = petCareAdvice(80, 150)
    expect(a.mood).toBe('calm')
    expect(a.action).toBe('play')
  })

  it('非有限饱腹按空腹处理，判为饿', () => {
    expect(petCareAdvice(Number.NaN, 900).action).toBe('feed')
  })

  it('心情与 petMoodOf 保持一致，不另立判定口径', () => {
    for (const h of [0, 20, 21, 90, 100]) {
      for (const a of [0, 99, 100, 299, 300, 1000]) {
        expect(petCareAdvice(h, a).mood).toBe(petMoodOf(h, a))
      }
    }
  })

  it('action 只会是三种之一', () => {
    for (const h of [0, 50, 100]) {
      for (const a of [0, 150, 400]) {
        expect(['feed', 'play', 'none']).toContain(petCareAdvice(h, a).action)
      }
    }
  })
})
