import { dungeonOf, type DungeonId } from './dungeon'
import { difficultyOf, type DifficultyId } from './dungeonDifficulty'

/**
 * 副本进度状态机。
 *
 * 定义表（shared/dungeon）给出了「几层、每层几波」，但没人管「现在打到哪了」
 * 和「什么时候算通关」。这份状态机补上那条时间轴：进本即 running，一波一波
 * 推到最后一层的最后一波转 boss，boss 倒下才 cleared，中途死亡 failed。
 *
 * 全部是**纯函数**：每个转移返回新对象，绝不原地改。这样同一份进度可以
 * 在服务端的结算里走一遍、在客户端的 UI 预览里再走一遍而互不污染。
 * 真副本实例要把进度存进连接状态、要靠协议同步是 tier 4（见 DEFERRED.md）；
 * 这里先把判定规则本身钉死。
 *
 * ⚠ 阶段划分与推进规则 demo 自创。官方数值只认 qq-sanguo-official-data.md。
 */
export type RunPhase = 'idle' | 'running' | 'boss' | 'cleared' | 'failed'

export interface DungeonRun {
  id: DungeonId
  difficulty: DifficultyId
  phase: RunPhase
  /** 当前层，1 基 */
  layer: number
  /** 当前层里的波次，1 基 */
  wave: number
  /** 击杀数（结算评级会读，可选以便老进度缺字段时也能转入） */
  kills?: number
  /** 死亡数（同上） */
  deaths?: number
}

/** 进本。副本或难度查不到就不给这份进度 —— 不让半张表混进状态机 */
export function newRun(id: DungeonId, difficulty: DifficultyId): DungeonRun | null {
  if (dungeonOf(id) === null || difficultyOf(difficulty) === null) return null
  return { id, difficulty, phase: 'running', layer: 1, wave: 1, kills: 0, deaths: 0 }
}

const clamp = (v: number, lo: number, hi: number): number => {
  if (!Number.isFinite(v)) return lo
  return Math.min(hi, Math.max(lo, Math.floor(v)))
}

/**
 * 打完当前波。终局（boss / cleared / failed）或坏进度原样返回：
 * 通关后再推进不该把 cleared 又算成新的一波。
 */
export function advanceWave(run: DungeonRun): DungeonRun {
  if (!run || typeof run !== 'object' || run.phase !== 'running') return run
  const def = dungeonOf(run.id)
  if (def === null) return run
  const layer = clamp(run.layer, 1, def.layers)
  const wave = clamp(run.wave, 1, def.wavesPerLayer)
  // 净化后的层 / 波**每个分支都写回**：只在判定里 clamp 却不写回的话，
  // layer=99 这种坏进度会顶着假层号混进 boss / cleared，结算读它算错奖励档。
  if (wave < def.wavesPerLayer) return { ...run, layer, wave: wave + 1 }
  if (layer < def.layers) return { ...run, layer: layer + 1, wave: 1 }
  // 最后一层最后一波打完，进 boss 关；不会在这里直接 cleared
  return { ...run, layer, wave, phase: 'boss' }
}

/** 能不能打 boss：只有 boss 阶段才放行 */
export function canEnterBoss(run: DungeonRun): boolean {
  return !!run && typeof run === 'object' && run.phase === 'boss'
}

/** boss 倒下才通关。非 boss 阶段调用原样返回 */
export function defeatBoss(run: DungeonRun): DungeonRun {
  if (!run || typeof run !== 'object' || run.phase !== 'boss') return run
  return { ...run, phase: 'cleared' }
}

/** 活动阶段（含 boss）死亡即失败；已终局的进度不改 */
export function failRun(run: DungeonRun): DungeonRun {
  if (!run || typeof run !== 'object') return run
  if (run.phase !== 'running' && run.phase !== 'boss') return run
  return { ...run, phase: 'failed' }
}
