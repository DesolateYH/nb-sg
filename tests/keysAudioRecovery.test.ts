import { afterEach, describe, expect, it, vi } from 'vitest'
import { KEY, Keys } from '../client/input/Keys'
import { Sfx, sfx } from '../client/audio/sfx'

vi.mock('phaser', () => ({ default: { Scene: class {} } }))

import { GameScene } from '../client/scenes/GameScene'

function makeParam() {
  return {
    value: 0, setValueAtTime: vi.fn(), linearRampToValueAtTime: vi.fn(),
    exponentialRampToValueAtTime: vi.fn(),
  }
}

function makeSceneAudio() {
  const target = new EventTarget()
  const oscillator = {
    frequency: makeParam(), connect: vi.fn(), disconnect: vi.fn(),
    start: vi.fn(), stop: vi.fn(),
  }
  const ctx = {
    state: 'suspended' as AudioContextState,
    currentTime: 1, sampleRate: 8, destination: {},
    createGain: () => ({ gain: makeParam(), connect() {}, disconnect() {} }),
    createBuffer: () => ({ getChannelData: () => new Float32Array(8) }),
    createOscillator: vi.fn(() => oscillator),
    resume: vi.fn(() => Promise.resolve()),
  }
  ctx.resume.mockImplementation(() => {
    ctx.state = 'running'
    return Promise.resolve()
  })
  vi.stubGlobal('window', { AudioContext: vi.fn(function () { return ctx }) })
  // 同一原生 EventTarget 上，Keys 比恢复监听先挂载；stopImmediatePropagation
  // 会真实阻断后注册的监听，比只派发给 document 的旧测试多覆盖了入口顺序。
  vi.stubGlobal('document', target)
  const audio = new Sfx()
  const resumeGesture = vi.spyOn(sfx, 'resume').mockImplementation(() => audio.resume())
  const scene = new GameScene()
  const { keys } = scene as unknown as { keys: Keys }
  return { target, ctx, oscillator, audio, keys, resumeGesture }
}

function keyEvent(code: string, repeat = false): Event {
  return Object.assign(new Event('keydown', { cancelable: true }), { code, repeat })
}

async function settleResume(): Promise<void> {
  await Promise.resolve()
  await Promise.resolve()
}

afterEach(() => {
  vi.restoreAllMocks()
  vi.unstubAllGlobals()
})

describe('GameScene 的实际 Keys 在守卫前恢复音频', () => {
  it.each([KEY.slots[0], KEY.menu, KEY.chat])('入场恢复拒绝后，%s 在拦截传播前恢复并保留按键边沿', async (code) => {
    const { target, ctx, oscillator, audio, keys } = makeSceneAudio()
    keys.attach(target)
    ctx.resume.mockRejectedValueOnce(new Error('initial resume denied'))
    audio.resume()
    await settleResume()
    const laterListener = vi.fn()
    target.addEventListener('keydown', laterListener, { capture: true })

    const event = keyEvent(code)
    target.dispatchEvent(event)
    await settleResume()
    audio.play('ui')

    expect(event.defaultPrevented).toBe(true)
    expect(laterListener).not.toHaveBeenCalled()
    expect(keys.consumePress(code)).toBe(true)
    expect(ctx.resume).toHaveBeenCalledTimes(2)
    expect(audio.state()).toBe('running')
    expect(oscillator.start).toHaveBeenCalledWith(ctx.currentTime)
    keys.detach()
  })

  it.each([KEY.slots[0], KEY.menu, KEY.chat])('Keys 已挂载后再次 suspended，%s 不依赖恢复监听的注册顺序', async (code) => {
    const { target, ctx, oscillator, audio, keys } = makeSceneAudio()
    audio.resume()
    await settleResume()
    keys.attach(target)
    ctx.state = 'suspended'
    audio.play('ui') // 在已经存在的 Keys 监听之后才重新监听恢复手势。

    target.dispatchEvent(keyEvent(code))
    await settleResume()
    audio.play('ui')
    expect(ctx.resume).toHaveBeenCalledTimes(2)
    expect(audio.state()).toBe('running')
    expect(oscillator.start).toHaveBeenCalledOnce()
    expect(keys.consumePress(code)).toBe(true)
    keys.detach()
  })

  it('输入框和菜单门禁不阻断恢复，也不产生游戏输入', async () => {
    const { target, ctx, audio, keys } = makeSceneAudio()
    keys.attach(target)
    ctx.resume.mockRejectedValueOnce(new Error('initial resume denied'))
    audio.resume()
    await settleResume()
    keys.uiActive = true
    const event = keyEvent(KEY.slots[0])
    Object.defineProperty(event, 'target', { value: { tagName: 'INPUT' } })
    target.dispatchEvent(event)
    await settleResume()

    expect(ctx.resume).toHaveBeenCalledTimes(2)
    expect(audio.state()).toBe('running')
    expect(event.defaultPrevented).toBe(false)
    expect(keys.consumePress(KEY.slots[0])).toBe(false)
    keys.detach()
  })

  it('重复绑定只回调一次，repeat 和 detach 后的按键都不再触发恢复', async () => {
    const { target, ctx, audio, keys, resumeGesture } = makeSceneAudio()
    keys.attach(target)
    keys.attach(target)
    ctx.resume.mockRejectedValueOnce(new Error('initial resume denied'))
    audio.resume()
    await settleResume()
    target.dispatchEvent(keyEvent(KEY.slots[0], true))
    expect(ctx.resume).toHaveBeenCalledOnce()
    expect(resumeGesture).not.toHaveBeenCalled()

    target.dispatchEvent(keyEvent(KEY.slots[0]))
    await settleResume()
    expect(ctx.resume).toHaveBeenCalledTimes(2)
    expect(resumeGesture).toHaveBeenCalledOnce()
    keys.detach()
    ctx.state = 'suspended'
    target.dispatchEvent(keyEvent(KEY.menu))
    expect(ctx.resume).toHaveBeenCalledTimes(2)
    expect(resumeGesture).toHaveBeenCalledOnce()
    expect(keys.consumePress(KEY.menu)).toBe(false)
  })

  it('未拦截的按键也只恢复一次，不由 document 键盘监听重复发起异步恢复', async () => {
    const { target, ctx, audio, keys } = makeSceneAudio()
    let completeResume: (() => void) | undefined
    ctx.resume.mockRejectedValueOnce(new Error('initial resume denied'))
      .mockImplementationOnce(() => new Promise<void>((resolve) => {
        completeResume = () => {
          ctx.state = 'running'
          resolve()
        }
      }))
    keys.attach(target)
    audio.resume()
    await settleResume()
    const event = keyEvent('KeyX')
    target.dispatchEvent(event)

    expect(event.defaultPrevented).toBe(false)
    expect(ctx.resume).toHaveBeenCalledTimes(2)
    expect(audio.state()).toBe('suspended')
    completeResume!()
    await settleResume()
    expect(audio.state()).toBe('running')
    keys.detach()
  })
})
