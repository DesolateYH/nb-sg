import { afterEach, describe, expect, it, vi } from 'vitest'
import { Sfx } from '../client/audio/sfx'
import { KEY, Keys } from '../client/input/Keys'

function makeParam() {
  return {
    value: 0,
    setValueAtTime: vi.fn(),
    linearRampToValueAtTime: vi.fn(),
    exponentialRampToValueAtTime: vi.fn(),
  }
}

function makeRecoveryHarness() {
  const gestures = new EventTarget()
  const addListener = vi.spyOn(gestures, 'addEventListener')
  const removeListener = vi.spyOn(gestures, 'removeEventListener')
  const oscillator = {
    type: 'sine', frequency: makeParam(),
    connect: vi.fn(), disconnect: vi.fn(), start: vi.fn(), stop: vi.fn(),
    onended: null as (() => void) | null,
  }
  const ctx = {
    state: 'suspended' as AudioContextState,
    currentTime: 1,
    sampleRate: 8,
    destination: {},
    createGain: vi.fn(() => ({ gain: makeParam(), connect: vi.fn(), disconnect: vi.fn() })),
    createBuffer: vi.fn(() => ({ getChannelData: () => new Float32Array(8) })),
    createOscillator: vi.fn(() => oscillator),
    resume: vi.fn(() => Promise.resolve()),
    close: vi.fn(() => Promise.resolve()),
  }
  ctx.resume.mockImplementation(() => {
    ctx.state = 'running'
    return Promise.resolve()
  })
  const Ctor = vi.fn(function () { return ctx })
  vi.stubGlobal('window', { AudioContext: Ctor })
  vi.stubGlobal('document', gestures)
  const sfx = new Sfx()
  const keyTarget = new EventTarget()
  const keys = new Keys(() => sfx.resume())
  keys.attach(keyTarget)
  return { gestures, keyTarget, addListener, removeListener, ctx, Ctor, oscillator, sfx }
}

function keyEvent(repeat = false): Event {
  return Object.assign(new Event('keydown', { cancelable: true }), { code: KEY.slots[0], repeat })
}

async function settleResume(): Promise<void> {
  await Promise.resolve()
  await Promise.resolve()
}

afterEach(() => vi.unstubAllGlobals())

describe('Sfx 从产品手势入口恢复', () => {
  it.each(['pointerdown', 'touchend', 'keydown'])('入场恢复拒绝后，%s 手势恢复并让菜单音效正常播放', async (type) => {
    const { gestures, keyTarget, ctx, oscillator, removeListener, sfx } = makeRecoveryHarness()
    ctx.resume.mockRejectedValueOnce(new Error('initial resume denied'))
    sfx.resume() // main.ts 的唯一一次入场调用。
    await settleResume()
    sfx.play('ui') // Menu.ts 的入口不会显式再次调用 resume。
    expect(ctx.createOscillator).not.toHaveBeenCalled()

    if (type === 'keydown') keyTarget.dispatchEvent(keyEvent())
    else gestures.dispatchEvent(new Event(type))
    await settleResume()
    sfx.play('ui')
    expect(sfx.state()).toBe('running')
    expect(ctx.resume).toHaveBeenCalledTimes(2)
    expect(oscillator.start).toHaveBeenCalledWith(ctx.currentTime)
    expect(removeListener).toHaveBeenCalledTimes(2)

    for (const next of ['pointerdown', 'touchend', 'keydown']) gestures.dispatchEvent(new Event(next))
    expect(ctx.resume).toHaveBeenCalledTimes(2)
  })

  it('连续音效不重试或重复监听，失败后只由下一次手势再次恢复', async () => {
    const { gestures, keyTarget, addListener, removeListener, ctx, sfx } = makeRecoveryHarness()
    ctx.resume.mockRejectedValueOnce(new Error('initial resume denied'))
      .mockRejectedValueOnce(new Error('retry denied'))
    sfx.resume()
    await settleResume()
    for (let i = 0; i < 100; i++) sfx.play('ui')
    expect(ctx.resume).toHaveBeenCalledOnce()
    expect(addListener).toHaveBeenCalledTimes(2)

    gestures.dispatchEvent(new Event('pointerdown'))
    await settleResume()
    expect(ctx.resume).toHaveBeenCalledTimes(2)
    expect(removeListener).not.toHaveBeenCalled()
    for (let i = 0; i < 100; i++) sfx.play('ui')
    expect(ctx.resume).toHaveBeenCalledTimes(2)
    expect(addListener).toHaveBeenCalledTimes(2)

    keyTarget.dispatchEvent(keyEvent(true))
    expect(ctx.resume).toHaveBeenCalledTimes(2)
    keyTarget.dispatchEvent(keyEvent())
    await settleResume()
    expect(ctx.resume).toHaveBeenCalledTimes(3)
    expect(removeListener).toHaveBeenCalledTimes(2)
  })

  it('构造失败后通过触屏手势重建 context，不要求产品再次显式 resume', async () => {
    const { gestures, Ctor, ctx, sfx } = makeRecoveryHarness()
    Ctor.mockImplementationOnce(function () { throw new Error('audio unavailable') })
    expect(() => sfx.resume()).not.toThrow()
    expect(sfx.state()).toBe('none')
    for (let i = 0; i < 100; i++) sfx.play('ui')
    expect(Ctor).toHaveBeenCalledOnce()
    gestures.dispatchEvent(new Event('touchend'))
    await settleResume()
    sfx.play('ui')
    expect(Ctor).toHaveBeenCalledTimes(2)
    expect(ctx.resume).toHaveBeenCalledOnce()
    expect(ctx.createOscillator).toHaveBeenCalledOnce()
  })

  it('resume 同步抛错后仍可由下一次键盘手势恢复', async () => {
    const { keyTarget, ctx, sfx } = makeRecoveryHarness()
    ctx.resume.mockImplementationOnce(() => { throw new Error('resume denied') })
    expect(() => sfx.resume()).not.toThrow()
    keyTarget.dispatchEvent(keyEvent())
    await settleResume()
    sfx.play('ui')
    expect(ctx.resume).toHaveBeenCalledTimes(2)
    expect(ctx.createOscillator).toHaveBeenCalledOnce()
  })

  it('静音入场恢复被拒绝后，调节音量的手势仍能解锁音频', async () => {
    const { gestures, ctx, sfx } = makeRecoveryHarness()
    ctx.resume.mockRejectedValueOnce(new Error('initial resume denied'))
    sfx.setVolume(0)
    sfx.resume()
    await settleResume()
    gestures.dispatchEvent(new Event('pointerdown'))
    sfx.setVolume(0.2)
    await settleResume()
    sfx.play('ui')
    expect(sfx.state()).toBe('running')
    expect(sfx.getVolume()).toBe(0.2)
    expect(ctx.createOscillator).toHaveBeenCalledOnce()
  })

  it('运行后再次 suspended 时，音效入口只监听一次并在下次手势恢复后清理', async () => {
    const { gestures, addListener, removeListener, ctx, sfx } = makeRecoveryHarness()
    sfx.resume()
    await settleResume()
    ctx.state = 'suspended'
    for (let i = 0; i < 100; i++) sfx.play('ui')
    expect(ctx.resume).toHaveBeenCalledOnce()
    expect(addListener).toHaveBeenCalledTimes(4)
    gestures.dispatchEvent(new Event('touchend'))
    await settleResume()
    sfx.play('ui')
    expect(ctx.resume).toHaveBeenCalledTimes(2)
    expect(ctx.createOscillator).toHaveBeenCalledOnce()
    expect(removeListener).toHaveBeenCalledTimes(4)
  })
})
