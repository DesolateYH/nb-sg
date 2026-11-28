import { describe, it, expect } from 'vitest'
import {
  INQUIRIES, inquireCost, inquireInfo, canInquire, inquireLine, inquireTopics,
} from '../shared/jianghu/tavernInquire'

describe('酒馆打听', () => {
  it('打听条目字段齐全，情报非空', () => {
    expect(INQUIRIES.length).toBeGreaterThan(0)
    for (const q of INQUIRIES) {
      expect(q.id.length).toBeGreaterThan(0)
      expect(q.cost).toBeGreaterThan(0)
      expect(q.info.length).toBeGreaterThan(0)
      expect(q.minRep).toBeGreaterThanOrEqual(0)
    }
  })

  it('inquireCost / inquireInfo 按 id 取，未知给 0 / 空串', () => {
    const q = INQUIRIES[0]
    expect(inquireCost(q.id)).toBe(q.cost)
    expect(inquireInfo(q.id)).toBe(q.info)
    for (const bad of ['nope', 'toString', '__proto__', 42, null] as any[]) {
      expect(inquireCost(bad)).toBe(0)
      expect(inquireInfo(bad)).toBe('')
      expect(inquireLine(bad)).toBe('')
    }
  })

  it('canInquire 需钱够且声望够', () => {
    const q = INQUIRIES[0]
    expect(canInquire(q.id, q.cost, q.minRep)).toBe(true)
    expect(canInquire(q.id, q.cost - 1, q.minRep)).toBe(false)
    expect(canInquire(q.id, q.cost, q.minRep - 1)).toBe(false)
  })

  it('坏钱数 / 坏声望不可打听', () => {
    const q = INQUIRIES[0]
    for (const bad of [NaN, -1, 1.5, Infinity, 'x', null] as any[]) {
      expect(canInquire(q.id, bad, bad)).toBe(false)
    }
  })

  it('inquireTopics 只列声望够的话题', () => {
    expect(inquireTopics(0).length).toBeGreaterThan(0)
    expect(inquireTopics(100000).length).toBe(INQUIRIES.length)
    for (const bad of [NaN, -1, Infinity] as any[]) {
      expect(inquireTopics(bad)).toEqual(inquireTopics(0))
    }
  })

  it('inquireLine 含话题与价格', () => {
    const q = INQUIRIES[0]
    const line = inquireLine(q.id)
    expect(line).toContain(String(q.cost))
    expect(line).toContain(q.info)
  })
})
