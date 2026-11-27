/**
 * argv 取值层的跨函数不变量审计（确定性抽查，无进程/网络/控制台副作用）。
 *
 * 单测逐点验过 argValue / argEcho / parsePerfArgs，但"它们彼此一致"从未被钉住：
 * 两种写法可能给出不同的值、回显可能与真实取值脱钩、重复 flag 的先后口径可能漂移、
 * perf 的等号写法可能悄悄回退默认值 —— 任一处漂移都会让"支持 --flag=value"变成假象。
 * 这里用固定种子生成一批 argv，逐条查跨函数不变量；同种子两次逐字段相同。
 */
import { argValue, argEcho } from './cliArg.mjs'
import { parsePerfArgs, validatePerfArgs } from './perfArgs.mjs'

/** 固定种子 LCG：审计可复现，调用顺序不影响结果。 */
function auditRng(seed) {
  let s = seed >>> 0
  return () => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0
    return s / 4294967296
  }
}

/**
 * runs 非整数 / 负数按 0，上限 1000 防跑飞。逐 run 检查：
 * 空格与等号写法同值、缺 flag 回退/default、裸 flag 为 true、下一个 flag 不被抢值、
 * 重复 flag 取首个、argv 不被改动、argEcho 与取值同源且两种写法同一串、
 * perf 的等号/空格写法 OPT 相同且合法样本不被校验层误拒。
 */
export function argAudit(runs = 200) {
  const total = Number.isInteger(runs) ? Math.max(0, Math.min(1000, runs)) : 0
  const mismatch = []
  const rand = auditRng(0x517a4d31)
  const names = ['bots', 'sec', 'stall', 'remote', 'no-browser']

  for (let k = 0; k < total; k++) {
    const name = names[k % names.length]
    const value = String(1 + Math.floor(rand() * 100000))
    const fallback = `fb-${k}`
    const flag = `--${name}`

    // 两种写法必须给出同一个值。
    const space = argValue([flag, value], name, fallback)
    const eq = argValue([`${flag}=${value}`], name, fallback)
    if (space !== value || eq !== value) {
      mismatch.push(`run ${k}: form mismatch ${space}/${eq}`)
    }
    if (argValue([], name, fallback) !== fallback) {
      mismatch.push(`run ${k}: missing flag lost fallback`)
    }
    if (argValue([flag], name, fallback) !== true) {
      mismatch.push(`run ${k}: bare flag not true`)
    }
    if (argValue([flag, '--sec', '1'], name, fallback) !== true) {
      mismatch.push(`run ${k}: stole the next flag`)
    }

    // 混用两种写法时按出现顺序取第一个，不因写法不同而翻转。
    const firstEq = argValue([`${flag}=${value}`, flag, 'other'], name, fallback)
    const firstSpace = argValue([flag, value, `${flag}=other`], name, fallback)
    if (firstEq !== value || firstSpace !== value) {
      mismatch.push(`run ${k}: first-wins broken ${firstEq}/${firstSpace}`)
    }

    // 取值与回显都不能改动调用方数组。
    const argv = ['pre', `${flag}=${value}`, 'post']
    const snapshot = argv.slice()
    argValue(argv, name, fallback)
    argEcho(argv, [name])
    if (argv.length !== snapshot.length || argv.some((v, i) => v !== snapshot[i])) {
      mismatch.push(`run ${k}: argv mutated`)
    }

    // 回显与真实取值同源：两种写法回显同一串，且只列给出的 flag。
    const wantEcho = `--${name}=${value}`
    const echoEq = argEcho([`${flag}=${value}`], [name])
    const echoSpace = argEcho([flag, value], [name])
    if (echoEq !== wantEcho || echoSpace !== wantEcho) {
      mismatch.push(`run ${k}: echo mismatch ${echoEq}/${echoSpace}`)
    }
    if (argEcho(argv, [name]) !== echoEq || argEcho([flag], [name]) !== `--${name}=true`) {
      mismatch.push(`run ${k}: echo not derived from argv`)
    }

    // 跨模块：perf 的等号写法必须与空格写法解析出完全一样的 OPT 和校验结论。
    const bots = 1 + Math.floor(rand() * 32)
    const sec = 1 + Math.floor(rand() * 60)
    const perfEq = parsePerfArgs([`--bots=${bots}`, `--sec=${sec}`])
    const perfSpace = parsePerfArgs(['--bots', String(bots), '--sec', String(sec)])
    if (JSON.stringify(perfEq) !== JSON.stringify(perfSpace)) {
      mismatch.push(`run ${k}: perf OPT differs by form`)
    }
    if (perfEq.bots !== bots || perfEq.seconds !== sec) {
      mismatch.push(`run ${k}: perf fell back to defaults`)
    }
    if (validatePerfArgs(perfEq).ok !== validatePerfArgs(perfSpace).ok ||
        !validatePerfArgs(perfEq).ok) {
      mismatch.push(`run ${k}: valid perf argv rejected`)
    }
  }

  return { ok: mismatch.length === 0, runs: total, mismatch }
}
