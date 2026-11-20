import { describe, expect, it } from 'vitest'
import { bufferDecision, bufferExpired } from '../client/ui/inputBuffer'

describe('inputBuffer 输入预输入判定', () => {
  it('CD 还早时不缓冲，也不承诺释放时间', () => {
    expect(bufferDecision(0.9, 0.2)).toEqual({ buffered: false, releaseIn: 0 })
  })

  it('进入 CD 末段窗口时缓冲，并告诉调用方还要等多久', () => {
    expect(bufferDecision(0.15, 0.2)).toEqual({ buffered: true, releaseIn: 0.15 })
  })

  it('CD 已就绪时立即出手，不需要缓冲', () => {
    expect(bufferDecision(0, 0.2)).toEqual({ buffered: false, releaseIn: 0 })
    expect(bufferDecision(-0.1, 0.2)).toEqual({ buffered: false, releaseIn: 0 })
  })

  it('窗口为 0 时关闭缓冲', () => {
    expect(bufferDecision(0.01, 0)).toEqual({ buffered: false, releaseIn: 0 })
  })

  it('剩余时间恰在窗口边界上算进窗口', () => {
    expect(bufferDecision(0.2, 0.2)).toEqual({ buffered: true, releaseIn: 0.2 })
  })

  it('坏输入退化为不缓冲，不产生 NaN 释放时间', () => {
    expect(bufferDecision(NaN, 0.2)).toEqual({ buffered: false, releaseIn: 0 })
    expect(bufferDecision(0.1, Infinity)).toEqual({ buffered: false, releaseIn: 0 })
    expect(bufferDecision(0.1, -1)).toEqual({ buffered: false, releaseIn: 0 })
  })

  it('缓冲队列里的输入超过最大年龄就丢弃', () => {
    expect(bufferExpired(50, 200)).toBe(false)
    expect(bufferExpired(200, 200)).toBe(false)
    expect(bufferExpired(201, 200)).toBe(true)
  })

  it('坏年龄一律丢弃，负年龄按刚发生处理', () => {
    expect(bufferExpired(NaN, 200)).toBe(true)
    expect(bufferExpired(Infinity, 200)).toBe(true)
    expect(bufferExpired(-1, 200)).toBe(false)
    expect(bufferExpired(10, 0)).toBe(true)
  })
})
