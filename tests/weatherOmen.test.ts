import { describe, it, expect } from 'vitest'
import { omenFor, omenText, OMNES_WEATHER, OMNES_TERRAIN } from '../shared/world/weatherOmen'

describe('weatherOmen — 天气与地带的预兆文案', () => {
  it('四种天气 × 四带各有预兆', () => {
    expect(OMNES_WEATHER.slice().sort()).toEqual(['clear', 'dust', 'fog', 'rain'])
    expect(OMNES_TERRAIN.length).toBe(4)
    for (const w of OMNES_WEATHER) for (const t of OMNES_TERRAIN) {
      expect(omenFor(w, t).length).toBeGreaterThan(0)
    }
  })

  it('同带不同天气的预兆不同，同天气不同带也不同', () => {
    expect(omenFor('rain', 'bamboo')).not.toBe(omenFor('clear', 'bamboo'))
    expect(omenFor('rain', 'bamboo')).not.toBe(omenFor('rain', 'scree'))
  })

  it('omenText 给出通用说法', () => {
    for (const w of OMNES_WEATHER) expect(omenText(w).length).toBeGreaterThan(0)
    expect(omenText('rain')).not.toBe(omenText('fog'))
  })

  it('未知天气/地带与原型键返回空串', () => {
    expect(omenFor('nope', 'bamboo')).toBe('')
    expect(omenFor('rain', 'nope')).toBe('')
    expect(omenFor('toString', 'bamboo')).toBe('')
    expect(omenFor('rain', 'toString')).toBe('')
    expect(omenText('constructor')).toBe('')
  })
})
