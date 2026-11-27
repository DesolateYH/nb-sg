/**
 * 天气异动提示：按当前天气给一句怪物行为预警。
 */
import { weatherAt, type WeatherId } from '../weather'
import { weatherMobAlert } from '../weatherMobAlert'

export function weatherMobAdvice(tick: unknown): string {
  return weatherMobAlert(weatherAt(tick as number).id as WeatherId)
}
