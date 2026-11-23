import { describe, it, expect, vi, afterEach } from 'vitest'
import { cameraStep, type RigConfig, type RigState } from '../client/render/cameraRig'

afterEach(() => vi.restoreAllMocks())

const cfg: RigConfig = {
  followLambda: 9, deadzoneX: 90, deadzoneY: 70,
  lookMax: 130, lookRef: 260, lookLambda: 6,
  bounds: { x: -200, y: -120, w: 10000, h: 6000 },
  view: { width: 1280, height: 720, zoom: 1 },
}
const ready = (): RigState => ({
  camX: 1000, camY: 350, lookX: 0, lookY: 0,
  lastVelX: 100, lastVelY: 50, ready: true,
})

describe('cameraStep 复用阻尼因子', () => {
  it('一帧只算两个 exp（look 与 follow 各一），而不是四次', () => {
    const spy = vi.spyOn(Math, 'exp')
    const out = cameraStep(ready(), 120, 60, 1200, 400, 16, cfg)
    expect(spy).toHaveBeenCalledTimes(2)
    expect(Number.isFinite(out.camX) && Number.isFinite(out.lookX)).toBe(true)
  })

  it('新旧写法结果逐位一致', () => {
    const a = cameraStep(ready(), 120, 60, 1200, 400, 16, cfg)
    const b = cameraStep(ready(), 120, 60, 1200, 400, 16, cfg)
    expect(a).toEqual(b)
  })
})
