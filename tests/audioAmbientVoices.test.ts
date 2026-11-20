import { describe, it, expect } from 'vitest'
import { ambientVoices, type AmbientMix } from '../client/audio/ambient'

describe('ambientVoices 环境音声部构造', () => {
  it('静音混合没有声部 —— 不该为无声的天气建振荡器', () => {
    expect(ambientVoices({ wind: 0, rain: 0 })).toEqual([])
  })

  it('只有风时只出一层低 Q 长噪声，起音短于整段', () => {
    const vs = ambientVoices({ wind: 0.5, rain: 0 })
    expect(vs).toHaveLength(1)
    expect(vs[0].type).toBe('noise')
    expect(vs[0].q!).toBeLessThan(1)
    expect(vs[0].dur).toBeGreaterThanOrEqual(0.5)
    expect(vs[0].attack).toBeLessThan(vs[0].dur)
    expect(vs[0].gain).toBeGreaterThan(0)
  })

  it('雨起来时多一层高中心频率的雨声', () => {
    const vs = ambientVoices({ wind: 0, rain: 0.8 })
    expect(vs).toHaveLength(1)
    expect(vs[0].type).toBe('noise')
    expect(vs[0].freq).toBeGreaterThan(3000)
    expect(vs[0].gain).toBeGreaterThan(0)
  })

  it('风雨齐来时两层都在，增益随强度单调', () => {
    const lo = ambientVoices({ wind: 0.2, rain: 0.2 })
    const hi = ambientVoices({ wind: 0.8, rain: 0.8 })
    expect(lo).toHaveLength(2)
    expect(hi).toHaveLength(2)
    expect(hi[0].gain).toBeGreaterThan(lo[0].gain)
    expect(hi[1].gain).toBeGreaterThan(lo[1].gain)
  })

  it('负值与 NaN 强度被夹回，不产出负增益或 NaN', () => {
    const bad: AmbientMix = { wind: Number.NaN, rain: -5 }
    expect(ambientVoices(bad)).toEqual([])
    for (const v of ambientVoices({ wind: 2, rain: 2 })) {
      expect(v.gain).toBeGreaterThan(0)
      expect(Number.isFinite(v.gain)).toBe(true)
    }
  })
})
