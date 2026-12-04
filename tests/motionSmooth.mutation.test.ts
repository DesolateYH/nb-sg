import { describe, expect, it } from 'vitest'
import { correctionDecay, predictLead, smoothCorrectionStep } from '../client/net/motionSmooth'

describe('motionSmooth 变异硬化：非法参数的退化路径', () => {
  it('纠偏时长为 0、负数或无限时退化为默认 100ms', () => {
    const ref = correctionDecay({ x: 10, y: 0 }, 50, 0, 100)
    expect(correctionDecay({ x: 10, y: 0 }, 50, 0, -100)).toEqual(ref)
    expect(correctionDecay({ x: 10, y: 0 }, 50, 0, Infinity)).toEqual(ref)
  })

  it('负的或无限的帧间隔不推进纠偏衰减', () => {
    expect(correctionDecay({ x: 10, y: 0 }, 50, -5, 100).remainingMs).toBe(50)
    expect(correctionDecay({ x: 10, y: 0 }, 50, Infinity, 100).remainingMs).toBe(50)
  })

  it('最大位移为负或无限时预测位移为 0', () => {
    expect(predictLead({ x: 0, y: 0 }, { x: 100, y: 0 }, 100, -5)).toEqual({ x: 0, y: 0 })
    expect(predictLead({ x: 0, y: 0 }, { x: 100, y: 0 }, 100, Infinity)).toEqual({ x: 0, y: 0 })
  })

  it('目标与起点相减溢出成 Infinity 时不移动，不产生 NaN', () => {
    const r = smoothCorrectionStep({ x: 1e308, y: 0 }, { x: -1e308, y: 0 }, 10)
    expect(r).toEqual({ x: 1e308, y: 0 })
  })
})
