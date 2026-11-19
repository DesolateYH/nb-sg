# 插话接力追问（OneBot chime follow-up）实现计划

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 插话发出后的 30 秒 / 3 条消息窗口内，若有人接话（AI 判定），机器人再回一句并可继续接力，像真人把话聊下去。

**Architecture:** 在 `OneBotAdapter` 内部按群维护一份内存态"接力链"。群消息入口对候选消息 spawn 一个串行后台判定：判"是"→生成暖男一句发出并重开窗口；判"否"→消耗一格；额度或时间用尽即结束。判定与生成都复用现有 `_chime_complete`（直连模型、无工具、无会话）。

**Tech Stack:** Python 3.11 / asyncio，hermes gateway OneBot v11 反向 WS 插件。测试用插件自带的自造 harness（`plugins/onebot/test_*.py`，用 hermes venv 直接跑）。

**Spec:** `/root/.hermes/plugins/onebot/docs/2026-11-02-chime-followup-design.md`

## 工作方式（本目录非 git 仓库）

- 代码在服务器 `/root/.hermes/plugins/onebot/adapter.py`，不在任何 git 仓库里。
- 每个 Task 的改法：先 `scp` 拉到本地工作副本编辑，改完再 `scp` 回服务器；
  **回传前务必先在服务器上留带时间戳的备份**（与现有 `.bak-*` 习惯一致）。
- 跑测试：`cd /usr/local/lib/hermes-agent && PYTHONPATH=/usr/local/lib/hermes-agent ONEBOT_PLUGINS_DIR=/root/.hermes/plugins ./venv/bin/python <testfile>`
- 所有 Task 完成后重启网关：`systemctl --user restart hermes-gateway`（先 `export XDG_RUNTIME_DIR=/run/user/0`）。

## Global Constraints

- 只改 `plugins/onebot/adapter.py` 与 `config.yaml`，**不新增依赖**。
- 所有模型调用走 `self._chime_complete()`（内部 `async_call_llm`），不带工具、不建会话。
- 判定/生成一律 `asyncio.create_task` 后台跑，**不得阻塞 WS 读循环**。
- 发送一律 `await self.send(f"group:{gid}", text, metadata={"no_merge": True})`。
- 候选口径 = 现有 `_chime_worthy`（有文字、非 @ 别人、≥ `_CHIME_MIN_CHARS`=4 字）。
- 配置项沿用"env 优先、`extra`(config.yaml) 兜底"的现有模式，默认：enabled=True、window=30s、max_msgs=3。

## Review Focus

- 群里两条候选消息几乎同时到达 → 必须**串行**判定（同一把锁），不得各回一句。
- 判定调用抛错 → 不卡读循环、不影响后续；结束该链即可。
- 生成返回空或异常 → 不发空消息、结束链。
- 链进行中又来一条候选消息 → 不得再触发新的独立插话。
- 窗口过期后链必须被清掉（否则新插话被永久堵死）。
- 有人 @ 机器人 → 链必须结束并交给 agent。

---

### Task 1: 判定/生成 prompt 与 `_verdict_yes`

**Files:**
- Modify: `adapter.py`（模块级常量/函数区，`_clean_chime_reply` 附近约 L257-291）
- Test: `plugins/onebot/test_chime_watch.py`（新建）

**Interfaces:**
- Produces: `_verdict_yes(raw: str) -> bool`、`_CHIME_JUDGE_PROMPT: str`、`_CHIME_FOLLOWUP_PROMPT: str`

- [ ] **Step 1: 写失败测试**

新建 `test_chime_watch.py`：文件头直接照抄 `test_chime.py` 的引导段（`os.environ.setdefault("ONEBOT_ACCESS_TOKEN", ...)`、两行 `sys.path.insert`、`Platform` 伪注册、`check()` 与 `FAILED` 列表、末尾 `__main__` 运行清单），换成本文件的 import 与用例；并把 `test_chime.py` 的 `make_adapter`/`group_msg`/`text`/`SELF`/`GROUP` 原样搬过来做基础 harness。

```python
from onebot.adapter import _verdict_yes

def test_verdict_yes():
    check("verdict: 是", _verdict_yes("是") is True)
    check("verdict: 是的。", _verdict_yes("是的。") is True)
    check("verdict: YES", _verdict_yes("YES") is True)
    check("verdict: 否", _verdict_yes("否") is False)
    check("verdict: 不确定", _verdict_yes("不确定") is False)
    check("verdict: 空", _verdict_yes("") is False)
```

- [ ] **Step 2: 跑测试确认失败**

Run: `cd /usr/local/lib/hermes-agent && PYTHONPATH=/usr/local/lib/hermes-agent ONEBOT_PLUGINS_DIR=/root/.hermes/plugins ./venv/bin/python /root/.hermes/plugins/onebot/test_chime_watch.py`
Expected: FAIL / ImportError（`cannot import name '_verdict_yes'`）

- [ ] **Step 3: 实现**

在 `adapter.py` 的 `_CHIME_PROMPT` 附近加两条常量，`_clean_chime_reply` 附近加解析函数：

```python
_CHIME_JUDGE_PROMPT = (
    "你在判断一个 QQ 群里的对话。你会看到你自己刚才说的一句，以及群里紧接着的某一句。\n"
    "只回答一个问题：后面这句是不是在接、在回应你刚才那句？\n"
    "是就只回「是」，不是就只回「否」，不要任何别的字。"
)

_CHIME_FOLLOWUP_PROMPT = (
    "你在一个 QQ 群里，人设是个嘴甜心软的暖男。有人接着你刚才那句话说了句新的，你想回他一句。\n"
    "像熟人在群里闲聊那样，用温暖、体贴、给人捧场的语气回一句：一句话，口语，不超过 30 个字。"
    "别太针对某个人、别指名点评谁，不抬杠、不阴阳、不追问，多照顾大家的情绪。"
    "不要解释、不要客套、不要用 markdown，也不要把话题引到你自己身上。"
    "只输出你要发的那句话本身。"
)


def _verdict_yes(raw: str) -> bool:
    """True when the judge answered yes (``是``/``yes``/…); anything else is no."""
    s = (raw or "").strip().lower()
    if not s:
        return False
    head = re.split(r"[\s，。,.！!？?：:；;]", s, maxsplit=1)[0]
    return head in ("是", "对", "yes", "y", "true", "1") or s.startswith("是")
```

- [ ] **Step 4: 跑测试确认通过**

Run: 同 Step 2。Expected: `ALL PASS`

- [ ] **Step 5: 备份并回传**

```bash
TS=$(date +%Y%m%d-%H%M%S)
ssh root@example.com "cp /root/.hermes/plugins/onebot/adapter.py /root/.hermes/plugins/onebot/adapter.py.bak-$TS-followup"
scp <本地工作副本>/adapter.py root@example.com:/root/.hermes/plugins/onebot/adapter.py
```

---

### Task 2: 链状态 + 配置项 + `_end_chain` + `_roll_chime` 守门

**Files:**
- Modify: `adapter.py`（`_Pending` 附近约 L472 加 dataclass；`__init__` chime 块后约 L539 加配置；`_roll_chime` L874 加守门）

**Interfaces:**
- Produces: `_ChimeChain`（`my_line: str`、`deadline: float`、`remaining: int`、`lock: asyncio.Lock`）；
  `self._chime_watch: Dict[str, _ChimeChain]`；`self.chime_watch_enabled: bool`、`self.chime_watch_window: float`、
  `self.chime_watch_max_msgs: int`；`self._end_chain(group_id: str) -> None`

- [ ] **Step 1: 写失败测试**

```python
from onebot.adapter import _ChimeChain

def test_watch_config_and_roll_guard():
    a = make_adapter(chime_watch_enabled=True, chime_watch_window=30, chime_watch_max_msgs=3)
    check("cfg: window", a.chime_watch_window == 30)
    check("cfg: max_msgs", a.chime_watch_max_msgs == 3)
    check("cfg: enabled", a.chime_watch_enabled is True)
    check("cfg: can be off", make_adapter(chime_watch_enabled=False).chime_watch_enabled is False)
    a.chime_prob = 1.0
    a._chime_watch[GROUP] = _ChimeChain(my_line="x", deadline=time.monotonic() + 30, remaining=3)
    check("guard: no new chime while a chain is live",
          a._roll_chime(GROUP, text("这句话够长了吧")) is False)
    a._end_chain(GROUP)
    check("end: chain cleared", GROUP not in a._chime_watch)
    check("guard: chime rolls again after the chain ends",
          a._roll_chime(GROUP, text("这句话够长了吧")) is True)
```

（`make_adapter` 的 `**extra` 已原样进 `PlatformConfig`，无需改。）

- [ ] **Step 2: 跑测试确认失败**

Run: 同 Task 1 Step 2。Expected: FAIL / ImportError（`_ChimeChain` 未定义）

- [ ] **Step 3: 实现**

`_Pending` 附近加 dataclass：

```python
@dataclass
class _ChimeChain:
    """One group's in-flight chime follow-up window."""
    my_line: str
    deadline: float                 # time.monotonic() 截止
    remaining: int                  # 还能再看几条消息
    lock: "asyncio.Lock" = field(default_factory=asyncio.Lock)
```

`__init__` 的 chime 块（`self._chime_tasks` 之后）加配置与状态；原 chime 日志行后补一行 follow-up 日志：

```python
        _watch_env = os.getenv("ONEBOT_CHIME_WATCH")
        self.chime_watch_enabled = self._truthy(
            _watch_env if _watch_env not in (None, "") else extra.get("chime_watch_enabled", True))
        self.chime_watch_window = max(0.0, _num(
            os.getenv("ONEBOT_CHIME_WATCH_WINDOW") or extra.get("chime_watch_window"), 30.0))
        self.chime_watch_max_msgs = max(0, int(_num(
            os.getenv("ONEBOT_CHIME_WATCH_MAX_MSGS") or extra.get("chime_watch_max_msgs"), 3)))
        self._chime_watch: Dict[str, _ChimeChain] = {}
```

```python
            if self.chime_watch_enabled:
                logger.info(
                    "OneBot: chime follow-up on (window=%.0fs, max_msgs=%d)",
                    self.chime_watch_window, self.chime_watch_max_msgs,
                )
```

`_end_chain`（放 `_roll_chime` 上方）：

```python
    def _end_chain(self, group_id: str) -> None:
        self._chime_watch.pop(group_id, None)
```

`_roll_chime` 开头加一行守门：

```python
        if group_id in self._chime_watch:
            return False
```

- [ ] **Step 4: 跑测试确认通过**

Run: 同 Task 1 Step 2；再跑一遍 `test_chime.py` 确认老用例不破。Expected: `ALL PASS` ×2

- [ ] **Step 5: 备份并回传**（命令同 Task 1 Step 5）

---

### Task 3: 判定/生成方法 + `_watch_step` + `_chime` 建链

**Files:**
- Modify: `adapter.py`（`_chime`/`_chime_complete` 一带，约 L898-927）

**Interfaces:**
- Consumes: Task 1/2 的常量、`_verdict_yes`、`_ChimeChain`、`self._chime_watch`/`self.chime_watch_*`/`self._end_chain`
- Produces: `async _judge_is_reply(self, my_line, text) -> bool`；`async _followup_complete(self, my_line, text) -> str`；
  `async _watch_step(self, group_id, name, text) -> None`

- [ ] **Step 1: 写失败测试**

harness（全程同一个 event loop，多事件一起 gather 以逼出并发串行化）：

```python
def make_watch_adapter(chime_line="晚上一起打本呗", verdicts=(), followups=()):
    a = make_adapter(chime_watch_enabled=True)
    a.judge_calls, a.followup_calls = [], []
    vq, fq = list(verdicts), list(followups)

    async def fake_judge(my_line, text):
        a.judge_calls.append((my_line, text))
        v = vq.pop(0) if vq else False
        if isinstance(v, Exception):
            raise v
        return v

    async def fake_followup(my_line, text):
        a.followup_calls.append((my_line, text))
        v = fq.pop(0) if fq else ""
        if isinstance(v, Exception):
            raise v
        return v

    async def fake_history(group_id, count=50, me=None):
        return ""

    async def fake_complete(messages):
        return chime_line                      # 只服务插话本身

    a._judge_is_reply, a._followup_complete = fake_judge, fake_followup
    a._fetch_group_history, a._chime_complete = fake_history, fake_complete
    return a


def run_watch(a, *, chain_msg, events):
    async def scenario():
        await a._chime(GROUP, "甲", chain_msg)      # 建立链
        for evt in events:
            await a._on_message_event(evt)          # 只 spawn，不等模型
        if a._chime_tasks:
            await asyncio.gather(*list(a._chime_tasks))
    asyncio.run(scenario())
    return a
```

用例：

```python
def test_followup_on_yes_resets_window():
    a = make_watch_adapter(verdicts=[True], followups=["好呀带我一个"])
    run_watch(a, chain_msg="有人在吗", events=[group_msg(text("算我一个"), mid=2)])
    check("yes: chime then one follow-up", [s[1] for s in a.sent] == ["晚上一起打本呗", "好呀带我一个"], a.sent)
    check("yes: judge saw my line + candidate", a.judge_calls == [("晚上一起打本呗", "算我一个")], a.judge_calls)
    check("yes: window reset with the new line",
          a._chime_watch[GROUP].remaining == 3 and a._chime_watch[GROUP].my_line == "好呀带我一个")


def test_three_misses_end_chain():
    a = make_watch_adapter(verdicts=[False, False, False])
    run_watch(a, chain_msg="有人在吗",
              events=[group_msg(text("第一句无关的话"), mid=2),
                      group_msg(text("第二句无关的话"), mid=3),
                      group_msg(text("第三句无关的话"), mid=4)])
    check("miss: only the chime went out", [s[1] for s in a.sent] == ["晚上一起打本呗"], a.sent)
    check("miss: chain ended after 3 misses", GROUP not in a._chime_watch, a._chime_watch)


def test_concurrent_messages_are_serialized():
    a = make_watch_adapter(verdicts=[False, True], followups=["来了来了"])
    run_watch(a, chain_msg="有人在吗", events=[group_msg(text("第一句闲聊的话"), mid=2),
                                               group_msg(text("算我一个"), mid=3)])
    sent = [s[1] for s in a.sent]
    check("serial: both judged", len(a.judge_calls) == 2, a.judge_calls)
    check("serial: exactly one follow-up sent", sent.count("来了来了") == 1, a.sent)


def test_judge_error_ends_chain():
    a = make_watch_adapter(verdicts=[RuntimeError("judge down")])
    run_watch(a, chain_msg="有人在吗", events=[group_msg(text("随便说点什么"), mid=2)])
    check("err: nothing extra, chain ended",
          [s[1] for s in a.sent] == ["晚上一起打本呗"] and GROUP not in a._chime_watch, a.sent)


def test_empty_generation_ends_chain():
    a = make_watch_adapter(verdicts=[True], followups=[""])
    run_watch(a, chain_msg="有人在吗", events=[group_msg(text("算我一个"), mid=2)])
    check("empty: no follow-up, chain ended",
          [s[1] for s in a.sent] == ["晚上一起打本呗"] and GROUP not in a._chime_watch, a.sent)


def test_judge_parses_model_answer():
    a = make_watch_adapter()
    calls = []

    async def fake_complete(messages):
        calls.append(messages)
        return "是"

    a._chime_complete = fake_complete
    yes = asyncio.run(a._judge_is_reply("要不要打本", "算我一个"))
    check("judge: 是 → True", yes is True)
    check("judge: prompt carries both lines",
          any("要不要打本" in m["content"] and "算我一个" in m["content"] for m in calls[0]), calls)


def test_followup_complete_cleans_reply():
    a = make_watch_adapter()

    async def fake_complete(messages):
        return "你：「来呀来呀」\n多余的解释"

    a._chime_complete = fake_complete
    out = asyncio.run(a._followup_complete("要不要打本", "算我一个"))
    check("followup: first line only, prefix stripped", out == "来呀来呀", repr(out))
```

- [ ] **Step 2: 跑测试确认失败**

Run: 同 Task 1 Step 2。Expected: FAIL（链建立后无人判定 / 无 follow-up / `_judge_is_reply` 不存在）

- [ ] **Step 3: 实现**

```python
    async def _judge_is_reply(self, my_line: str, text: str) -> bool:
        raw = await self._chime_complete([
            {"role": "system", "content": _CHIME_JUDGE_PROMPT},
            {"role": "user", "content": (
                f"你在群里刚才说：「{my_line}」\n"
                f"群里紧接着有人说了：「{text}」\n"
                "这句是不是在接你刚才那句？只回答 是 或 否。"
            )},
        ])
        return _verdict_yes(raw)

    async def _followup_complete(self, my_line: str, text: str) -> str:
        raw = await self._chime_complete([
            {"role": "system", "content": _CHIME_FOLLOWUP_PROMPT},
            {"role": "user", "content": (
                f"你刚才在群里说：「{my_line}」\n"
                f"有人接着你说了：「{text}」\n"
                "回他一句。"
            )},
        ])
        return _clean_chime_reply(raw)

    async def _watch_step(self, group_id: str, name: str, text: str) -> None:
        """判定一条候选消息，命中就回一句并重开窗口。全程持链锁，串行。"""
        chain = self._chime_watch.get(group_id)
        if chain is None:
            return
        async with chain.lock:
            chain = self._chime_watch.get(group_id)     # 等锁期间可能已结束/重置
            if chain is None:
                return
            if time.monotonic() >= chain.deadline:
                self._end_chain(group_id)
                return
            try:
                is_reply = await self._judge_is_reply(chain.my_line, text)
            except Exception as e:
                logger.warning("OneBot: chime follow-up judge failed on group %s: %s", group_id, e)
                self._end_chain(group_id)
                return
            if not is_reply:
                chain.remaining -= 1
                logger.info("OneBot: chime follow-up on group %s: not a reply (left=%d)",
                            group_id, chain.remaining)
                if chain.remaining <= 0:
                    self._end_chain(group_id)
                return
            try:
                reply = await self._followup_complete(chain.my_line, text)
            except Exception as e:
                logger.warning("OneBot: chime follow-up gen failed on group %s: %s", group_id, e)
                self._end_chain(group_id)
                return
            if not reply:
                self._end_chain(group_id)
                return
            result = await self.send(f"group:{group_id}", reply, metadata={"no_merge": True})
            logger.info("OneBot: chime follow-up on group %s sent=%s (%d chars)",
                        group_id, result.success, len(reply))
            chain.my_line = reply
            chain.remaining = self.chime_watch_max_msgs
            chain.deadline = time.monotonic() + self.chime_watch_window
```

`_chime` 现有 `result = await self.send(...)` 与 `logger.info(...)` 之后追加建链：

```python
        if (result.success and self.chime_watch_enabled
                and self.chime_watch_window > 0 and self.chime_watch_max_msgs > 0):
            self._chime_watch[group_id] = _ChimeChain(
                my_line=reply,
                deadline=time.monotonic() + self.chime_watch_window,
                remaining=self.chime_watch_max_msgs,
            )
```

- [ ] **Step 4: 跑测试确认通过**

Run: 同 Task 1 Step 2。Expected: `ALL PASS`

- [ ] **Step 5: 备份并回传**（命令同 Task 1 Step 5）

---

### Task 4: 接线进 `_on_message_event`

**Files:**
- Modify: `adapter.py`（group 分支，约 L805-814）

**Interfaces:**
- Consumes: `self._chime_watch`、`self._end_chain`、`self.chime_watch_enabled`、`_chime_worthy`、
  `_extract_text_from_segments`、`self._watch_step`
- Produces: `def _watch_step_if_active(self, group_id: str, sender: dict, segments) -> bool`

- [ ] **Step 1: 写失败测试**

```python
def feed_only(a, events):
    async def scenario():
        for evt in events:
            await a._on_message_event(evt)
        if a._chime_tasks:
            await asyncio.gather(*list(a._chime_tasks))
    asyncio.run(scenario())
    return a


def test_candidate_filter_keeps_chain():
    a = make_watch_adapter(verdicts=[True], followups=["接住"])
    run_watch(a, chain_msg="有人在吗", events=[
        group_msg([{"type": "at", "data": {"qq": "1741540842"}},
                   {"type": "text", "data": {"text": " 你昨天去哪了呀"}}], mid=2),   # @别人 → 跳过
        group_msg(text("哈"), mid=3),                                                # 太短 → 跳过
    ])
    check("filter: @别人/短消息都不判、不耗额度",
          a.judge_calls == [] and a._chime_watch[GROUP].remaining == 3,
          (a.judge_calls, a._chime_watch))


def test_expired_window_ends_chain_without_judging():
    a = make_watch_adapter(verdicts=[True], followups=["不该发出去"])
    a._chime_watch[GROUP] = _ChimeChain(my_line="x", deadline=time.monotonic() - 1, remaining=3)
    feed_only(a, [group_msg(text("过期之后来的话"), mid=2)])
    check("expired: nothing judged, chain cleared",
          a.judge_calls == [] and GROUP not in a._chime_watch, (a.judge_calls, a._chime_watch))


def test_at_self_ends_chain():
    a = make_watch_adapter()
    a.dispatched = []
    run_watch(a, chain_msg="有人在吗", events=[
        group_msg([{"type": "at", "data": {"qq": int(SELF)}},
                   {"type": "text", "data": {"text": " 帮我查下法连"}}], mid=2),
    ])
    check("at: a direct @ ends the chain and goes to the agent",
          GROUP not in a._chime_watch and len(a.dispatched) == 1, (a._chime_watch, a.dispatched))


def test_watch_disabled_creates_no_chain():
    a = make_watch_adapter()
    a.chime_watch_enabled = False
    run_watch(a, chain_msg="有人在吗", events=[])
    check("off: no chain created", GROUP not in a._chime_watch, a._chime_watch)
```

（`make_watch_adapter` 里把 `a.handle_message` 换成记录到 `a.dispatched` 的 fake。）

- [ ] **Step 2: 跑测试确认失败**

Run: 同 Task 1 Step 2。Expected: FAIL（候选没被拦 / @ 没断链）

- [ ] **Step 3: 实现**

加方法（`_watch_step` 附近）：

```python
    def _watch_step_if_active(self, group_id: str, sender: dict, segments) -> bool:
        """链在跑且这条是候选时，spawn 一个后台判定并报告"已消费"。
        同步返回：绝不在读循环里 await 模型。"""
        chain = self._chime_watch.get(group_id)
        if chain is None:
            return False
        if time.monotonic() >= chain.deadline:
            self._end_chain(group_id)
            return False
        if not _chime_worthy(segments):
            return False
        name = sender.get("card") or sender.get("nickname") or str(sender.get("user_id", "") or "")
        text = _extract_text_from_segments(segments).strip()
        task = asyncio.get_event_loop().create_task(self._watch_step(group_id, name, text))
        self._chime_tasks.add(task)
        task.add_done_callback(self._chime_tasks.discard)
        return True
```

group 分支改为（其余行不动）：

```python
            at_self = _is_at_self(segments, self_id)
            if self.group_at_only and not at_self:
                if self.chime_watch_enabled and self._watch_step_if_active(group_id, sender, segments):
                    return
                if self._roll_chime(group_id, segments):
                    self._start_chime(group_id, user_id, sender, segments)
                return
            if at_self:
                self._end_chain(group_id)
```

- [ ] **Step 4: 跑测试确认通过**

Run: 同 Task 1 Step 2；再跑 `test_chime.py`（尤其 `test_at_message_unchanged`）。Expected: `ALL PASS` ×2

- [ ] **Step 5: 备份并回传**（命令同 Task 1 Step 5）

---

### Task 5: 配置 + 部署 + 线上验证

**Files:**
- Modify: `config.yaml`（`platforms.onebot`，约 L529-532）

- [ ] **Step 1: 加配置**

```yaml
platforms:
  onebot:
    # 随机插话：这些群里不被 @ 也会偶尔接一句（见 plugins/onebot/adapter.py 文档）
    chime_groups: "423569637,951245477"
    chime_prob: 0.3
    chime_cooldown: 600
    # 插话接力：插话后 30 秒 / 3 条消息内有人接话就再回一句，可继续接力
    chime_watch_enabled: true
    chime_watch_window: 30
    chime_watch_max_msgs: 3
```

- [ ] **Step 2: 备份并回传**

```bash
TS=$(date +%Y%m%d-%H%M%S)
ssh root@example.com "cp /root/.hermes/config.yaml /root/.hermes/config.yaml.bak-$TS-followup"
scp <本地工作副本>/config.yaml root@example.com:/root/.hermes/config.yaml
```

- [ ] **Step 3: 语法与单测**

```bash
ssh root@example.com '/usr/local/lib/hermes-agent/venv/bin/python -c "import ast; ast.parse(open(\"/root/.hermes/plugins/onebot/adapter.py\").read()); print(\"adapter OK\")"'
ssh root@example.com '/usr/local/lib/hermes-agent/venv/bin/python -c "import yaml; yaml.safe_load(open(\"/root/.hermes/config.yaml\")); print(\"config OK\")"'
```
再各跑一次 `test_chime.py` 与 `test_chime_watch.py`。Expected: `ALL PASS`

- [ ] **Step 4: 重启网关并验证加载**

```bash
ssh root@example.com 'export XDG_RUNTIME_DIR=/run/user/0; systemctl --user restart hermes-gateway'
```
Expected 日志（`/root/.hermes/logs/gateway.log`）出现并 WS 重连：
`OneBot: chime follow-up on (window=30s, max_msgs=3)` 与 `OneBot: WS client connected`

- [ ] **Step 5: 线上抽样观察**

观察两个目标群出现 `OneBot: chime follow-up on group ... sent=True`，确认接力回复能发出、
没有连发/刷屏；异常则用 `.bak-*` 回滚 + 重启。
