import { describe, it, expect } from 'vitest'
import { weatherMobAdvice } from '../shared/companion/weatherMobAdvice'
import { weatherMobAlert } from '../shared/weatherMobAlert'
import { weatherAt } from '../shared/weather'

describe('weatherMobAdvice', () => {
  it('matches alert for current weather', () => {
    expect(weatherMobAdvice(0)).toBe(weatherMobAlert(weatherAt(0).id))
    expect(weatherMobAdvice(NaN)).toBe(weatherMobAlert('clear'))
  })
})
