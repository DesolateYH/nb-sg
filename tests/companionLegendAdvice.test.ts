import { describe, it, expect } from 'vitest'
import { legendAdvice } from '../shared/companion/legendAdvice'
import { legendOf } from '../shared/world/landmarkLegend'

describe('legendAdvice', () => {
  it('title and unlocked state', () => {
    const a = legendAdvice('lm-wangzhu', [])
    expect(a.title).toBe(legendOf('lm-wangzhu')!.title)
    expect(a.unlocked).toBe(false)
  })
  it('unknown id gives empty', () => {
    expect(legendAdvice('constructor', []).title).toBe('')
  })
})
