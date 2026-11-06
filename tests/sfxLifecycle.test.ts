import { afterEach, describe, expect, it, vi } from 'vitest'
import { SFX, Sfx } from '../client/audio/sfx'

function makeNode() {
  const connections = new Set<object>()
  return {
    connections,
    connect(target: object) { connections.add(target) },
    disconnect() { connections.clear() },
  }
}

function makeParam() {
  return {
    value: 0,
    setValueAtTime: vi.fn(),
    linearRampToValueAtTime: vi.fn(),
    exponentialRampToValueAtTime: vi.fn(),
  }
}

function makeGain() {
  return { ...makeNode(), gain: makeParam() }
}

function makeSource() {
  return {
    ...makeNode(),
    type: 'sine',
    frequency: makeParam(),
    buffer: null as AudioBuffer | null,
    onended: null as (() => void) | null,
    start: vi.fn(),
    stop: vi.fn(),
  }
}

function makeAudioHarness() {
  const gains: ReturnType<typeof makeGain>[] = []
  const oscillators: ReturnType<typeof makeSource>[] = []
  const buffers: ReturnType<typeof makeSource>[] = []
  const filters: ReturnType<typeof makeFilter>[] = []
  function makeFilter() {
    return { ...makeNode(), type: 'bandpass', frequency: makeParam(), Q: makeParam() }
  }
  const ctx = {
    state: 'running',
    currentTime: 10,
    sampleRate: 8,
    destination: {},
    createGain() {
      const node = makeGain()
      gains.push(node)
      return node
    },
    createBuffer: () => ({ getChannelData: () => new Float32Array(8) }),
    createOscillator() {
      const node = makeSource()
      oscillators.push(node)
      return node
    },
    createBufferSource() {
      const node = makeSource()
      buffers.push(node)
      return node
    },
    createBiquadFilter() {
      const node = makeFilter()
      filters.push(node)
      return node
    },
  }
  vi.stubGlobal('window', { AudioContext: vi.fn(function () { return ctx }) })
  return { ctx, gains, oscillators, buffers, filters, sfx: new Sfx() }
}

afterEach(() => vi.unstubAllGlobals())

describe('Sfx 声部结束释放连接', () => {
  it('纯音结束后断开声源与包络，保留主音量节点供下一声使用', () => {
    const { ctx, gains, oscillators, sfx } = makeAudioHarness()
    sfx.play('ui')
    const [master, env] = gains
    const [osc] = oscillators
    expect(osc.connections.has(env)).toBe(true)
    expect(env.connections.has(master)).toBe(true)
    expect(osc.stop).toHaveBeenCalledWith(ctx.currentTime + SFX.ui[0].dur)

    osc.onended?.()
    expect(osc.connections.size).toBe(0)
    expect(env.connections.size).toBe(0)
    expect(master.connections.has(ctx.destination)).toBe(true)

    sfx.play('pickup')
    expect(oscillators).toHaveLength(2)
    expect(gains[2].connections.has(master)).toBe(true)
  })

  it('噪声结束后断开声源、滤波器和包络，不切断同一音效的纯音层', () => {
    const { ctx, gains, oscillators, buffers, filters, sfx } = makeAudioHarness()
    sfx.play('hit')
    const [master, noiseEnv, toneEnv] = gains
    const [src] = buffers
    const [filter] = filters
    expect(src.connections.has(filter)).toBe(true)
    expect(filter.connections.has(noiseEnv)).toBe(true)
    expect(src.stop).toHaveBeenCalledWith(ctx.currentTime + SFX.hit[0].dur)

    src.onended?.()
    expect(src.connections.size).toBe(0)
    expect(filter.connections.size).toBe(0)
    expect(noiseEnv.connections.size).toBe(0)
    expect(oscillators[0].connections.has(toneEnv)).toBe(true)
    expect(toneEnv.connections.has(master)).toBe(true)
    expect(master.connections.has(ctx.destination)).toBe(true)
  })

  it('前一声部结束时保留尚未结束的延迟声部，分别结束后各自释放', () => {
    const { ctx, gains, oscillators, sfx } = makeAudioHarness()
    sfx.play('coin')
    const [master, firstEnv, delayedEnv] = gains
    const [first, delayed] = oscillators
    const delayedStart = ctx.currentTime + (SFX.coin[1].delay ?? 0)
    expect(delayed.start).toHaveBeenCalledWith(delayedStart)
    expect(delayed.stop).toHaveBeenCalledWith(delayedStart + SFX.coin[1].dur)

    first.onended?.()
    expect(firstEnv.connections.size).toBe(0)
    expect(delayed.connections.has(delayedEnv)).toBe(true)
    expect(delayedEnv.connections.has(master)).toBe(true)

    delayed.onended?.()
    expect(delayed.connections.size).toBe(0)
    expect(delayedEnv.connections.size).toBe(0)
    expect(master.connections.has(ctx.destination)).toBe(true)
  })
})
