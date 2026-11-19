/**
 * 音效。**全部现场合成，不加载任何素材**——版权约束和画面那边一样：
 * 这个 demo 一个字节的美术与音频素材都不引入。
 *
 * 合成用 Web Audio 的三块积木：振荡器（有音高的东西）、噪声（打击与脚步）、
 * 增益包络（决定它听起来是「敲」还是「嗡」）。一个音由若干层叠起来，
 * 层与层的差别就是音色的全部来源。
 *
 * 这个文件**只描述音色，不碰 AudioContext**，所以能在 node 下单测——
 * 「有没有哪个音的起音比整段还长」这类问题正是要断言的，而它听不出来是
 * 「闷了一下」还是「本来就该这样」。真正发声的是 Sfx 类（下半段），
 * 它的 AudioContext 只在方法里创建。
 */

/** 同一个音的最小间隔。一发群攻打中五只怪会同时触发五声，叠起来是爆音 */
export const SFX_THROTTLE_MS = 60

export type SfxId =
  | 'hit' | 'cast' | 'die' | 'levelup' | 'pickup' | 'coin'
  | 'ui' | 'deny' | 'hurt' | 'zone'
  // ── 后几轮新加的四套玩法各自的音。**都不能借用现成的**：
  // 采集借 pickup 的话「收了一把笋」和「捡起地上的东西」听着一样；
  // 重击借 hit 的话那一记范围砸和普通挨打一个动静，而它是最该听出来的一下
  | 'gather' | 'forge' | 'travel' | 'slam'

/** 一层声音。tone 是有音高的振荡器，noise 是白噪声过一个带通 */
export interface Voice {
  type: 'tone' | 'noise'
  /** 起始频率（noise 时是带通中心频率） */
  freq: number
  /** 终止频率。给了就在 dur 内线性滑过去 —— 上滑读作「起」，下滑读作「落」 */
  freqTo?: number
  /** 这一层从什么时候开始响（秒）。错开一点就是「两声」而不是「一声」 */
  delay?: number
  dur: number
  gain: number
  /** 起音时长（秒）。**必须小于 dur**，否则包络永远升不完 */
  attack: number
  wave?: OscillatorType
  /** noise 的带通 Q。越大越像敲击，越小越像风声 */
  q?: number
}

/**
 * 音色表。
 *
 * 定音色的思路是「先说清它是什么动作」：
 *   - 打击 = 一层噪声（皮肉/金属的接触）+ 一层快速下滑的低音（力量）
 *   - 出招 = 上滑的正弦（蓄起来了）
 *   - 死亡 = 下滑 + 一层长噪声（散掉）
 *   - 升级 = 三个音的分解和弦，唯一一个「有旋律」的音，因为它是好事
 *   - 拾取 = 极短的高音方波，像捡起一枚硬币的「叮」
 */
export const SFX: Record<SfxId, Voice[]> = {
  hit: [
    { type: 'noise', freq: 1800, dur: 0.09, gain: 0.35, attack: 0.002, q: 1.2 },
    { type: 'tone', freq: 180, freqTo: 70, dur: 0.12, gain: 0.3, attack: 0.002, wave: 'triangle' },
  ],
  hurt: [
    { type: 'noise', freq: 900, dur: 0.13, gain: 0.3, attack: 0.003, q: 0.8 },
    { type: 'tone', freq: 300, freqTo: 120, dur: 0.16, gain: 0.22, attack: 0.004, wave: 'sawtooth' },
  ],
  cast: [
    { type: 'tone', freq: 260, freqTo: 700, dur: 0.22, gain: 0.22, attack: 0.02, wave: 'sine' },
    { type: 'tone', freq: 520, freqTo: 1400, dur: 0.22, gain: 0.09, attack: 0.02, wave: 'sine' },
  ],
  die: [
    { type: 'tone', freq: 420, freqTo: 90, dur: 0.4, gain: 0.26, attack: 0.006, wave: 'sawtooth' },
    { type: 'noise', freq: 600, dur: 0.42, gain: 0.16, attack: 0.02, q: 0.5 },
  ],
  // 分解和弦（宫—角—徵，五声音阶里最稳的三个音）。三层各自 delay，
  // 一起响的话就是一个和弦，听起来是「通知」而不是「奖励」
  levelup: [
    { type: 'tone', freq: 523, dur: 0.16, gain: 0.2, attack: 0.008, wave: 'triangle' },
    { type: 'tone', freq: 659, delay: 0.1, dur: 0.16, gain: 0.2, attack: 0.008, wave: 'triangle' },
    { type: 'tone', freq: 784, delay: 0.2, dur: 0.3, gain: 0.22, attack: 0.008, wave: 'triangle' },
  ],
  pickup: [
    { type: 'tone', freq: 900, freqTo: 1250, dur: 0.08, gain: 0.18, attack: 0.003, wave: 'square' },
  ],
  coin: [
    { type: 'tone', freq: 1180, dur: 0.06, gain: 0.16, attack: 0.002, wave: 'square' },
    { type: 'tone', freq: 1560, delay: 0.05, dur: 0.09, gain: 0.14, attack: 0.002, wave: 'square' },
  ],
  ui: [
    { type: 'tone', freq: 620, dur: 0.04, gain: 0.12, attack: 0.002, wave: 'square' },
  ],
  deny: [
    { type: 'tone', freq: 180, dur: 0.14, gain: 0.18, attack: 0.004, wave: 'square' },
  ],
  // 跨带播报。低沉的一记，像远处的钟 —— 它是环境提示，不该抢战斗音的位置
  zone: [
    { type: 'tone', freq: 196, dur: 0.55, gain: 0.16, attack: 0.02, wave: 'sine' },
    { type: 'tone', freq: 294, delay: 0.02, dur: 0.45, gain: 0.08, attack: 0.02, wave: 'sine' },
  ],
  /**
   * 采集。**一层短噪声（掐断 / 刨开）+ 一个往上收的小音**（拿到手了）。
   * 和 pickup 的分别：那个是纯高音「叮」，这个前面有一下摩擦声 ——
   * 收一把笋是「从地里拔出来」，不是「捡起来」。
   */
  gather: [
    { type: 'noise', freq: 2600, dur: 0.07, gain: 0.2, attack: 0.002, q: 0.6 },
    { type: 'tone', freq: 480, freqTo: 720, delay: 0.03, dur: 0.11, gain: 0.14, attack: 0.004, wave: 'triangle' },
  ],
  /**
   * 打造。**两记锤声**：一层金属噪声 + 一记短促的低音，第二记稍轻 ——
   * 铁匠打铁从来不是一下。第二记比第一记高一点，读作「成了」。
   */
  forge: [
    { type: 'noise', freq: 3200, dur: 0.06, gain: 0.26, attack: 0.001, q: 2.2 },
    { type: 'tone', freq: 220, freqTo: 90, dur: 0.1, gain: 0.24, attack: 0.001, wave: 'triangle' },
    { type: 'noise', freq: 3600, delay: 0.14, dur: 0.05, gain: 0.2, attack: 0.001, q: 2.4 },
    { type: 'tone', freq: 260, freqTo: 110, delay: 0.14, dur: 0.09, gain: 0.18, attack: 0.001, wave: 'triangle' },
  ],
  /**
   * 发车。一记上滑加一层风声 —— 读作「走了」。
   * 和 zone（远处的钟）分开：那个是「你到了另一带」，这个是「你被送走了」。
   */
  travel: [
    { type: 'tone', freq: 300, freqTo: 900, dur: 0.3, gain: 0.2, attack: 0.02, wave: 'sine' },
    { type: 'noise', freq: 1200, dur: 0.34, gain: 0.12, attack: 0.06, q: 0.4 },
  ],
  /**
   * 精英重击落地。**全表最低最重的一记**：一层很低的下滑（地动）+ 一层
   * 大 Q 的低频噪声（土石）。它要能从混战的一片 hit 里立刻分出来。
   */
  slam: [
    { type: 'tone', freq: 130, freqTo: 42, dur: 0.34, gain: 0.4, attack: 0.002, wave: 'triangle' },
    { type: 'noise', freq: 260, dur: 0.3, gain: 0.28, attack: 0.004, q: 0.35 },
    { type: 'noise', freq: 1600, dur: 0.1, gain: 0.14, attack: 0.002, q: 1 },
  ],
}

/** 一个音总共响多久（含各层的 delay）。用来断言没有哪个音拖太长 */
export function voiceLength(vs: Voice[]): number {
  return Math.max(...vs.map((v) => (v.delay ?? 0) + v.dur))
}

/** 音量夹到 0..1。NaN 当作默认值 —— localStorage 存的是字符串，可能被改坏 */
export function clampVolume(v: number): number {
  if (!Number.isFinite(v)) return DEFAULT_VOLUME
  return Math.max(0, Math.min(1, v))
}

export const DEFAULT_VOLUME = 0.5

/** 同名音的限流。每个 id 各记一个时间戳，互不影响 */
export class SfxThrottle {
  private last = new Map<SfxId, number>()

  allow(id: SfxId, now: number): boolean {
    // 非有限时钟绝不入表：一次 NaN 会让之后每次 now - NaN 都是 NaN，
    // `< 60` 恒假 → 节流永久失效，每次受击都叠一层音。
    if (!Number.isFinite(now)) return false
    const t = this.last.get(id)
    if (t !== undefined && now - t < SFX_THROTTLE_MS) return false
    this.last.set(id, now)
    return true
  }
}

/**
 * 发声端。
 *
 * **AudioContext 只在方法里建**，模块顶层一个 Web Audio 的值都不碰，
 * 所以上面那一半能在 node 下单测。
 *
 * 浏览器不允许在用户手势之前出声，所以 context 一开始是 suspended 的；
 * `resume()` 挂在入场页那颗「进入」按钮上——那是整个流程里第一次点击。
 */
export class Sfx {
  private ctx: AudioContext | null = null
  private master: GainNode | null = null
  private noiseBuf: AudioBuffer | null = null
  private throttle = new SfxThrottle()
  private volume = DEFAULT_VOLUME
  private recoveryTarget: Document | null = null
  // 键盘手势由场景经 Keys 的守卫前回调接入，避免被游戏键的捕获监听截断。
  private readonly recoveryGestures = ['pointerdown', 'touchend'] as const
  private readonly recoverOnGesture = (): void => {
    this.resume()
  }

  /** 在用户手势里调。第一次调时才真正建 AudioContext */
  resume(): void {
    const ctx = this.ensure()
    if (ctx && ctx.state === 'suspended') {
      this.waitForGesture()
      try {
        void ctx.resume().catch(() => {}).then(() => {
          if (ctx.state === 'running' || ctx.state === 'closed') this.stopWaitingForGesture()
        })
      } catch {
        // 保留手势监听，后续菜单/移动/音量操作会再尝试，不依赖入场页再次调用。
      }
    } else if (ctx?.state === 'running' || ctx?.state === 'closed') {
      this.stopWaitingForGesture()
    }
  }

  setVolume(v: number): void {
    this.volume = clampVolume(v)
    if (this.master) this.master.gain.value = this.volume
  }

  getVolume(): number {
    return this.volume
  }

  /** 诊断用：AudioContext 现在是什么状态。scripts/browser-check.mjs 会读它 */
  state(): string {
    return this.ctx?.state ?? 'none'
  }

  private waitForGesture(): void {
    if (this.recoveryTarget || typeof document === 'undefined') return
    this.recoveryTarget = document
    for (const type of this.recoveryGestures) {
      this.recoveryTarget.addEventListener(type, this.recoverOnGesture, true)
    }
  }

  private stopWaitingForGesture(): void {
    if (!this.recoveryTarget) return
    for (const type of this.recoveryGestures) {
      this.recoveryTarget.removeEventListener(type, this.recoverOnGesture, true)
    }
    this.recoveryTarget = null
  }

  private ensure(): AudioContext | null {
    if (this.ctx) return this.ctx
    if (typeof window === 'undefined') return null
    let ctx: AudioContext | null = null
    try {
      const Ctor = window.AudioContext
        ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
      if (!Ctor) return null
      ctx = new Ctor()
      const master = ctx.createGain()
      master.gain.value = this.volume
      master.connect(ctx.destination)
      // 一秒白噪声，全部打击音共用一份。每次现生成的话每一声都要
      // 填四万多个采样，密集战斗里这一项就够掉帧
      const buf = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate)
      const data = buf.getChannelData(0)
      for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1
      // 全部成功后才缓存，初始化失败不留下无法重试的半成品。
      this.ctx = ctx
      this.master = master
      this.noiseBuf = buf
      return ctx
    } catch {
      try {
        void ctx?.close().catch(() => {})
      } catch {
        // 清理失败同样不能打断游戏。
      }
      this.waitForGesture()
      return null
    }
  }

  play(id: SfxId): void {
    // 初始化失败后只等下一次手势，不让战斗事件逐帧重建 context。
    if (this.volume === 0 || (this.recoveryTarget && !this.ctx)) return
    const ctx = this.ensure()
    if (!ctx || !this.master) return
    if (ctx.state !== 'running') {
      if (ctx.state === 'suspended') this.waitForGesture()
      else if (ctx.state === 'closed') this.stopWaitingForGesture()
      return
    }
    this.stopWaitingForGesture()
    if (!this.throttle.allow(id, ctx.currentTime * 1000)) return
    for (const v of SFX[id]) this.voice(ctx, this.master, v)
  }

  private voice(ctx: AudioContext, out: GainNode, v: Voice): void {
    const t0 = ctx.currentTime + (v.delay ?? 0)
    const env = ctx.createGain()
    env.gain.setValueAtTime(0.0001, t0)
    env.gain.linearRampToValueAtTime(v.gain, t0 + v.attack)
    // 指数衰减到接近 0 而不是 0：exponentialRamp 的目标值不能是 0，
    // 而线性衰减听起来是「被切断」，不是「衰下去」
    env.gain.exponentialRampToValueAtTime(0.0001, t0 + v.dur)
    env.connect(out)

    if (v.type === 'noise') {
      if (!this.noiseBuf) return
      const src = ctx.createBufferSource()
      src.buffer = this.noiseBuf
      // 从缓冲里随机取一段起点，否则每一声噪声的波形完全一样，
      // 连打时会听出周期性的「嗒嗒嗒」
      const bp = ctx.createBiquadFilter()
      bp.type = 'bandpass'
      bp.frequency.value = v.freq
      bp.Q.value = v.q ?? 1
      src.connect(bp)
      bp.connect(env)
      // 每层结束后只释放自己的连接，主音量节点继续供其它声部使用。
      src.onended = () => {
        src.disconnect()
        bp.disconnect()
        env.disconnect()
      }
      src.start(t0, Math.random() * 0.5, v.dur)
      src.stop(t0 + v.dur)
      return
    }

    const osc = ctx.createOscillator()
    osc.type = v.wave ?? 'sine'
    osc.frequency.setValueAtTime(v.freq, t0)
    if (v.freqTo !== undefined) {
      osc.frequency.exponentialRampToValueAtTime(v.freqTo, t0 + v.dur)
    }
    osc.connect(env)
    osc.onended = () => {
      osc.disconnect()
      env.disconnect()
    }
    osc.start(t0)
    osc.stop(t0 + v.dur)
  }
}

/**
 * 全局单例。**必须是单例**：AudioContext 是稀缺资源（Chrome 上一页最多六个），
 * 每个场景各建一个的话重连几次就再也出不了声。
 */
export const sfx = new Sfx()
