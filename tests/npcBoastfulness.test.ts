import { describe, it, expect } from 'vitest'
import { BOASTFULNESSES, boastfulnessOf, boastfulnessLine, boastfulnessLevel, isBoastful, boastfulnessIds } from '../shared/social/npcBoastfulness'

describe('NPC 吹嘘', () => {
  it('每人都有吹嘘记录', () => {
    for (const key of Object.keys(BOASTFULNESSES)) {
      const v = boastfulnessOf(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('boastfulnessOf 返回副本，未知给 null', () => {
    const key = Object.keys(BOASTFULNESSES)[0]
    const v = boastfulnessOf(key)!
    v.text = '污染'
    expect(boastfulnessOf(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(boastfulnessOf(bad)).toBeNull()
      expect(boastfulnessLine(bad)).toBe('')
      expect(boastfulnessLevel(bad)).toBe(0)
      expect(isBoastful(bad)).toBe(false)
    }
  })

  it('boastfulnessIds 与表键一致', () => {
    expect(boastfulnessIds()).toEqual(Object.keys(BOASTFULNESSES))
  })

  it('boastfulnessLevel / isBoastful 一致', () => {
    for (const key of Object.keys(BOASTFULNESSES)) expect(boastfulnessLevel(key)).toBe(boastfulnessOf(key)!.level)
    const hit = Object.keys(BOASTFULNESSES).find((k) => boastfulnessLevel(k) >= 7)!
    expect(isBoastful(hit)).toBe(true)
    expect(isBoastful('nope')).toBe(false)
  })

  it('boastfulnessLine 含文字', () => {
    const key = Object.keys(BOASTFULNESSES)[0]
    expect(boastfulnessLine(key)).toContain(boastfulnessOf(key)!.text)
  })
})
