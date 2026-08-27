import { describe, it, expect } from 'vitest'
import {
  SFX, SFX_THROTTLE_MS, SfxThrottle, clampVolume, voiceLength, type SfxId,
} from '../client/audio/sfx'

const IDS = Object.keys(SFX) as SfxId[]

describe('音色表', () => {
  it('每个音都至少有一层 —— 空数组等于按了没声', () => {
    for (const id of IDS) expect(SFX[id].length).toBeGreaterThan(0)
  })

  it('每一层都有正的时长与音量', () => {
    for (const id of IDS) {
      for (const v of SFX[id]) {
        expect(v.dur).toBeGreaterThan(0)
        expect(v.gain).toBeGreaterThan(0)
        expect(v.gain).toBeLessThanOrEqual(1)
      }
    }
  })

  it('没有一个音超过一秒 —— 战斗音效拖长了会互相叠成噪音', () => {
    for (const id of IDS) expect(voiceLength(SFX[id])).toBeLessThanOrEqual(1)
  })

  it('起音不长于整段 —— attack 比 dur 还大的话包络永远升不完，'
    + '听起来是一声闷响', () => {
    for (const id of IDS) {
      for (const v of SFX[id]) expect(v.attack).toBeLessThan(v.dur)
    }
  })

  /**
   * **每一个音都得有人在用。** 只在表里存在的音等于不存在，而这一条
   * 反过来更要紧：后几轮加的四套玩法（采集 / 打造 / 发车 / 精英重击）
   * 一开始全是**没有声音**的，或者借了一个语义不对的音
   * （重击借 hit，那一记范围砸和普通挨打一个动静，而它最该听得出来）。
   *
   * 判据是「client/ 下有没有 sfx.play('id')」。写死一张清单的话
   * 迟早和代码对不上。
   */
  it('表里每一个音都真的有代码在放 —— 只在表里存在的音等于不存在', async () => {
    const { readFileSync, readdirSync, statSync } = await import('node:fs')
    const { join } = await import('node:path')
    const walk = (dir: string): string[] => readdirSync(dir).flatMap((n) => {
      const p = join(dir, n)
      return statSync(p).isDirectory() ? walk(p) : p.endsWith('.ts') ? [p] : []
    })
    const src = walk('client').map((p) => readFileSync(p, 'utf8')).join('\n')
    // 收集所有 sfx.play(...) 的实参里出现的字符串字面量。
    // **不能只匹配 `sfx.play('id')`**：有的调用点是三元
    // （`sfx.play(onMe ? 'hurt' : 'hit')`），那样 hurt 会被判成没人放
    const played = new Set<string>()
    // **括号要配对地扫**，不能用 /sfx\.play\(([^)]*)\)/：有的调用点实参里
    // 自己带括号（`sfx.play(/买入|卖出/.test(ev.text) ? 'coin' : 'deny')`），
    // 非贪婪匹配会停在 `.test(...)` 那个右括号上，'deny' 被切掉，判成没人放
    for (let i = src.indexOf('sfx.play('); i >= 0; i = src.indexOf('sfx.play(', i + 1)) {
      let depth = 0
      let j = i + 'sfx.play'.length
      for (; j < src.length; j++) {
        if (src[j] === '(') depth++
        else if (src[j] === ')' && --depth === 0) break
      }
      const args = src.slice(i + 'sfx.play('.length, j)
      for (const q of args.matchAll(/'([a-z]+)'/g)) played.add(q[1])
    }
    for (const id of IDS) expect(played.has(id), `没人放 ${id}`).toBe(true)
    // **不做反向断言**（「放的每个 id 都在表里」）。实参里的字符串字面量不一定
    // 是音名 —— 有的调用点是 `sfx.play(x === 'wuzhu' ? 'coin' : 'pickup')`，
    // 'wuzhu' 是个比较的操作数。要分清得真的解析表达式，而反向那半条本来
    // 就有 tsc 顶着（SfxId 是联合类型，写错的 id 编译不过）
  })

  it('频率都在人耳范围里', () => {
    for (const id of IDS) {
      for (const v of SFX[id]) {
        expect(v.freq).toBeGreaterThan(20)
        expect(v.freq).toBeLessThan(20000)
        if (v.freqTo !== undefined) {
          expect(v.freqTo).toBeGreaterThan(20)
          expect(v.freqTo).toBeLessThan(20000)
        }
      }
    }
  })

  it('打击与拾取这几个最常响的都在表里', () => {
    for (const id of ['hit', 'cast', 'levelup', 'pickup', 'coin', 'die'] as const) {
      expect(SFX[id]).toBeDefined()
    }
  })
})

describe('SfxThrottle', () => {
  it('第一声放行', () => {
    expect(new SfxThrottle().allow('hit', 1000)).toBe(true)
  })

  it('同一个音在窗口内只响一次 —— 一发群攻打中五只怪会同时触发五声，'
    + '叠起来是爆音而不是五次打击', () => {
    const t = new SfxThrottle()
    t.allow('hit', 1000)
    expect(t.allow('hit', 1000 + SFX_THROTTLE_MS - 1)).toBe(false)
  })

  it('窗口过了再响', () => {
    const t = new SfxThrottle()
    t.allow('hit', 1000)
    expect(t.allow('hit', 1000 + SFX_THROTTLE_MS)).toBe(true)
  })

  it('不同的音互不影响 —— 打击压住了拾取声就等于漏掉一次反馈', () => {
    const t = new SfxThrottle()
    t.allow('hit', 1000)
    expect(t.allow('pickup', 1000)).toBe(true)
  })
})

describe('clampVolume', () => {
  it('夹在 0..1', () => {
    expect(clampVolume(-3)).toBe(0)
    expect(clampVolume(2)).toBe(1)
    expect(clampVolume(0.4)).toBeCloseTo(0.4)
  })

  it('非数字当作默认值 —— localStorage 里存的是字符串，'
    + '被人改成 "loud" 之后不能把整个音频链路弄哑', () => {
    expect(clampVolume(Number('loud'))).toBeGreaterThan(0)
  })
})
