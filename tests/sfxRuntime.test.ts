import { afterEach, describe, expect, it, vi } from 'vitest'
import { Sfx } from '../client/audio/sfx'

function makeContext() {
  const master = { gain: { value: 0 }, connect: vi.fn() }
  return {
    state: 'suspended' as AudioContextState,
    sampleRate: 8,
    destination: {},
    createGain: vi.fn(() => master),
    createBuffer: vi.fn(() => ({ getChannelData: () => new Float32Array(8) })),
    resume: vi.fn(() => Promise.resolve()),
    close: vi.fn(() => Promise.resolve()),
  }
}

afterEach(() => {
  vi.unstubAllGlobals()
})

describe('Sfx 音频不可用时降级', () => {
  it('没有浏览器 window 时恢复和播放都安全返回', () => {
    const sfx = new Sfx()
    expect(() => sfx.resume()).not.toThrow()
    expect(() => sfx.play('hit')).not.toThrow()
    expect(sfx.state()).toBe('none')
  })

  it('浏览器没有 Web Audio 时不阻断入场', () => {
    vi.stubGlobal('window', {})
    const sfx = new Sfx()
    expect(() => sfx.resume()).not.toThrow()
    expect(() => sfx.play('hit')).not.toThrow()
    expect(sfx.state()).toBe('none')
  })

  it('AudioContext 构造被拒绝时安全返回，后续手势仍能重试', () => {
    const ctx = makeContext()
    const Ctor = vi.fn(function () { return ctx })
      .mockImplementationOnce(function () { throw new Error('audio unavailable') })
    vi.stubGlobal('window', { AudioContext: Ctor })
    const sfx = new Sfx()
    expect(() => sfx.resume()).not.toThrow()
    expect(sfx.state()).toBe('none')
    sfx.resume()
    expect(Ctor).toHaveBeenCalledTimes(2)
    expect(ctx.resume).toHaveBeenCalledOnce()
  })

  it('初始化缓冲失败时不缓存半初始化 context，并释放后允许重试', () => {
    const broken = makeContext()
    broken.createBuffer.mockImplementation(() => { throw new Error('buffer unavailable') })
    const healthy = makeContext()
    const Ctor = vi.fn(function () { return healthy })
      .mockImplementationOnce(function () { return broken })
    vi.stubGlobal('window', { AudioContext: Ctor })
    const sfx = new Sfx()
    expect(() => sfx.resume()).not.toThrow()
    expect(sfx.state()).toBe('none')
    expect(broken.close).toHaveBeenCalledOnce()
    sfx.resume()
    expect(Ctor).toHaveBeenCalledTimes(2)
    expect(healthy.resume).toHaveBeenCalledOnce()
  })

  it('resume 同步抛错时不阻断入场，下一次手势仍可恢复', () => {
    const ctx = makeContext()
    ctx.resume.mockImplementationOnce(() => { throw new Error('resume denied') })
    vi.stubGlobal('window', { AudioContext: vi.fn(function () { return ctx }) })
    const sfx = new Sfx()
    expect(() => sfx.resume()).not.toThrow()
    expect(() => sfx.resume()).not.toThrow()
    expect(ctx.resume).toHaveBeenCalledTimes(2)
  })

  it('resume Promise 拒绝有处理器，下一次手势仍可重试', async () => {
    const rejected = Promise.reject(new Error('resume denied'))
    // 测试先接住拒绝，避免旧实现污染 Vitest；另行断言产品注册了拒绝处理器。
    void rejected.catch(() => {})
    const catchRejection = vi.spyOn(rejected, 'catch')
    const ctx = makeContext()
    ctx.resume.mockReturnValueOnce(rejected)
    vi.stubGlobal('window', { AudioContext: vi.fn(function () { return ctx }) })
    const sfx = new Sfx()
    sfx.resume()
    expect(catchRejection).toHaveBeenCalledWith(expect.any(Function))
    await Promise.resolve()
    sfx.resume()
    expect(ctx.resume).toHaveBeenCalledTimes(2)
  })

  it('支持 webkitAudioContext，并复用 context 与初始化前的音量', () => {
    const ctx = makeContext()
    const Ctor = vi.fn(function () { return ctx })
    vi.stubGlobal('window', { webkitAudioContext: Ctor })
    const sfx = new Sfx()
    sfx.setVolume(0.2)
    sfx.resume()
    sfx.resume()
    expect(Ctor).toHaveBeenCalledOnce()
    expect(ctx.createGain.mock.results[0].value.gain.value).toBe(0.2)
  })

  it('已经运行的 context 无需再次恢复', () => {
    const ctx = makeContext()
    ctx.state = 'running'
    vi.stubGlobal('window', { AudioContext: vi.fn(function () { return ctx }) })
    new Sfx().resume()
    expect(ctx.resume).not.toHaveBeenCalled()
  })
})
