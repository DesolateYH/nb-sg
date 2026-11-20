import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import {
  CHAT_ROLL_MS, chatRollIn, chatScrollStep, chatScrollTarget,
} from '../client/ui/chatScroll'

/** 聊天输入栏展开与滚动的纯数据；参数 demo 自创。 */
describe('chatRollIn', () => {
  it('从下方 10px、透明 0 滚到原位、不透明 1', () => {
    expect(chatRollIn(0).offsetY).toBeCloseTo(10, 6)
    expect(chatRollIn(0).alpha).toBe(0)
    expect(chatRollIn(CHAT_ROLL_MS).offsetY).toBe(0)
    expect(chatRollIn(CHAT_ROLL_MS).alpha).toBe(1)
  })

  it('单调收敛，坏输入退化为稳定可见的原位值', () => {
    const ys = [0, 0.25, 0.5, 1, 3].map((p) => chatRollIn(p * CHAT_ROLL_MS).offsetY)
    for (let i = 1; i < ys.length; i++) expect(ys[i]).toBeLessThanOrEqual(ys[i - 1])
    for (const t of [NaN, Infinity, -Infinity, -5]) {
      const m = chatRollIn(t)
      expect(Number.isFinite(m.offsetY)).toBe(true)
      expect(m.alpha).toBeGreaterThanOrEqual(0)
      expect(m.alpha).toBeLessThanOrEqual(1)
    }
  })
})

describe('chatScrollTarget', () => {
  it('内容超过一屏时滚到底，没超过时不滚（不为负）', () => {
    expect(chatScrollTarget(3, 20, 100)).toBe(0)
    expect(chatScrollTarget(10, 20, 100)).toBe(100)
    expect(chatScrollTarget(10, 20, 150)).toBe(50)
  })

  it('坏输入退化为 0，不产 NaN', () => {
    for (const n of [NaN, Infinity, -Infinity]) {
      expect(chatScrollTarget(n, 20, 100)).toBe(0)
      expect(chatScrollTarget(10, n, 100)).toBe(0)
      expect(chatScrollTarget(10, 20, n)).toBe(0)
    }
    expect(chatScrollTarget(10, -1, 100)).toBe(0)
  })
})

describe('chatScrollStep', () => {
  it('按时间推进逼近目标，不越过目标', () => {
    expect(chatScrollStep(0, 100, 0)).toBe(0)
    const a = chatScrollStep(0, 100, 16)
    expect(a).toBeGreaterThan(0)
    expect(a).toBeLessThanOrEqual(100)
    expect(chatScrollStep(0, 100, 100000)).toBe(100)
    expect(chatScrollStep(100, 0, 100000)).toBe(0)
  })

  it('坏输入保持当前值，不倒退', () => {
    expect(chatScrollStep(50, 100, NaN)).toBe(50)
    expect(chatScrollStep(50, 100, -1)).toBe(50)
    expect(chatScrollStep(NaN, 100, 16)).toBe(100)
    expect(chatScrollStep(50, NaN, 16)).toBe(50)
  })
})

describe('CSS 与纯函数保持一致', () => {
  it('index.html 的输入栏展开时长等于 CHAT_ROLL_MS', () => {
    const html = readFileSync(new URL('../client/index.html', import.meta.url), 'utf8')
    expect(html).toContain(`animation: chatRollIn ${CHAT_ROLL_MS}ms`)
  })
})
