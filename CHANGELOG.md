# Changelog

## 0.7.1 — 2026-12-12

- 合并 PR #1（@supersharp）：完整英文客户端本地化。状态条、挂起队列/编辑、设置面板、豁免按钮、节假日、状态错误、时长和时钟单位都走 `ctx.locale`；中文文案、注释和文档保留。
- 新增 `test/locale.test.mjs`：校验 `zh`/`en` 键集合一致，且所有字面 `t('key')` 在两个字典中都存在。
- 纯客户端文案改动，无 Host/权限/依赖/行为变更；测试 66/66 通过。

## 0.7.0 — 2026-12-12

- 新增 dsh-tui 适配：底栏右侧 `offpeak-guard` 字段显示 `峰 · 距谷 1时30分` / `谷 · 距峰 …`，tone 为峰时 warning、谷价 success；悬停详情显示暂停/挂起/规划计数，每 15 秒刷新。
- 只通过 `ctx.inject(['tuiStatus'])` 在 TUI 宿主注册，Web 端行为不变；新增 `lib/tui.js` 与 `test/tui-status.test.mjs`。
- TUI 中继续使用现有 `offpeak_guard` / `offpeak_status` / `offpeak_plan` 工具；重启 dsh-tui 后底栏字段加载。
- 测试 64/64 通过。

## 0.6.2 — 2026-11-24

- 适配手机/窄屏：状态条在 `max-width: 640px` 下自动换行、左对齐，隐藏模型名，豁免按钮可独立换行，不再被挤成逐字竖排；挂起队列卡片和编辑框宽度自适应。
- 桌面端布局不变；测试 62/62 通过。

## 0.6.1 — 2026-11-19

- 修复「有挂起消息仍补发自动恢复」：谷价恢复有 `resumeDelay`，挂起消息在一个 tick 投递、自动恢复在下一个 tick 执行；旧的去重集合只在投递当个 tick 有效，下一 tick 已为空。现在 `deliverHeld()` 投递成功后立即把该会话的 `paused` 记录标记为 `resumedBy: 'held-message'`，跨 tick 也不会再补发「谷价时段已经开始，请继续…」。
- 测试 62/62 通过。

## 0.6.0 — 2026-11-18

- 挂起消息可在谷价自动发送前编辑：输入框状态条下方以「排队中」卡片列出当前会话的峰时挂起消息，支持编辑文本/删除；编辑保留附件块，投递使用修改后的内容。
- 新增 Host 接口 `held:update` / `held:delete`（只允许操作当前会话的挂起消息）；status 快照附带挂起消息的 `content`/`model`/`provider`。
- 谷价恢复去重：如果挂起消息已经成功投递，不再补发「【错峰调度】谷价时段已经开始…」的自动恢复指令，避免同一会话同时收到两条消息；被跳过的暂停记录标记 `resumedBy: 'held-message'`。
- 豁免会话并投递挂起消息时，同样标记该会话的暂停记录，避免谷价 tick 再发自动恢复。
- 新增 `test/held-edit.test.mjs`（编辑/附件保留/越权/删除/按修改后内容投递）；`test/exempt-release.test.mjs` 增加暂停记录标记断言。

## 0.5.0 — 2026-11-18

- 会话被豁免时，立即发送该会话在峰时挂起的消息：按 `at` 升序投递、保留原 `content`，标记 `deliveredBy: 'exempt'`；其它会话的挂起消息保持不变，取消豁免不会触发投递。
- `offpeak_guard exempt` 的返回值和文本提示新增 `releasedHeld`（本次发送的挂起消息数）。
- `deliverHeld` 支持按会话过滤，并加 `busy.held` 锁，避免豁免投递与谷价 tick 重复发送。
- 新增 `test/exempt-release.test.mjs`：覆盖只投递目标会话、按时间顺序、`deliveredBy` 标记、取消豁免不重复投递。

## 0.4.2 — 2026-11-17

- 适配工业酸性皮肤（`dsh-industrial-acid-skin` v2.4.x），只在 `html[data-industrial-acid]` 下生效：
  - 皮肤把本插件的时钟与自带的 AppearanceFooter 放进同一个 `sidebar.footer.action` 容器、横向排布，左栏计时被拉成一整列并挤压皮肤控件；现在改为纵向堆叠，计时占整行，皮肤 footer 恢复完整宽度。
  - 左栏计时改为皮肤风格的直角边框 + 等宽字体，折叠侧栏保持 32×32 图标；皮肤把 footer 收进「更多」抽屉时，计时在抽屉关闭时隐藏、展开时随抽屉一起出现。
  - 设置面板沿用皮肤的直角边框、等宽标题和绿色硬阴影；分段按钮、复选框、会话豁免按钮改用皮肤色板。
  - 输入框状态条改用皮肤等宽字体；峰/谷状态色按皮肤白天/黑夜模式与调色盘自适应，不再写死红绿。
  - 侧栏计时与设置面板分别按侧栏/页面的 token 计算颜色，避免自定义深色 accent 调色盘时出现浅字浅底；皮肤把动效设为「关闭」或系统开启减弱动效时，时钟不再闪烁。
  - 未安装皮肤时外观与 0.4.1 完全一致；新增 `test/acid-skin.test.mjs` 锁定皮肤样式块只作用于 `html[data-industrial-acid]`。
- 修复 `test/hold.test.mjs` 在并行跑完整测试时偶发读不到刚落盘的 `state.json`（改为轮询等待写入完成）。

## 0.4.1 — 2026-11-17

- 修复连续多条峰时挂起消息可能倒序投递：暂存改为追加，谷价投递前按 `at` 升序稳定排序，保持用户发送顺序。

## 0.4.0 — 2026-11-17

- 新增峰时消息挂起：监听 `agent/inbox/inserted`，在 Agent 唤醒/claim 前把用户消息移出 inbox，保存 `content`，谷价开始后按原内容自动重投；默认开启，设置面板可关闭。
- 设置面板新增「峰时发送的消息先挂起」开关；状态条显示「挂起 N」；`offpeak_status` 增加挂起消息行。
- 修复面板同步：左侧会话行、输入框状态条、设置面板、左栏时钟改为订阅同一份 `status.json` store；任意一处修改后统一重读并通知全部面板，关闭再打开也不会拿到旧副本。
- 新增 `test/hold.test.mjs`：验证峰时消息在进入回合前被摘出暂存、谷价 tick 按原内容投递。
- 新增 `holdMessages` Config 字段与 `DSH_OFFPEAK_HOLD_MESSAGES` 环境变量。

## 0.3.4 — 2026-11-15

- 收紧模型工具的会话边界：`offpeak_plan` 的 add/list/remove/clear 只能作用于调用者当前会话；显式传其它 `sessionId` 会被拒绝。
- `offpeak_guard` 的 `pause_now` / `resume_now` / `run_plans_now` / `exempt` / `unexempt` 全部只作用于当前会话；`pause_now` 不再全局 cancel 其它会话。
- 移除模型工具修改全局 `pause_mode` 的能力，峰时策略只能由用户在设置面板切换。
- `offpeak_status` / `offpeak_guard status` 只返回当前会话的暂停、豁免、规划明细；规则/倒计时仍为全局只读信息。
- 规划新增 `createdBySessionId`；自动执行时只投递创建者与目标一致的规划，旧版无创建者的规划标记失败并跳过。
- 允许目标会话删除/清空自己名下的旧版规划（没有 `createdBySessionId` 但 `sessionId` 匹配）。
- 新增 `test/guard-authorization.test.mjs`（真实 guard 的旧计划隔离、owner 过滤、addPlan 校验）和工具层 pause/status 授权测试。

## 0.3.3 — 2026-11-14

- 设置接口 `/plugins/dsh-offpeak-guard/action` 补上准入：路由只在 `webServer` 与 `connection` 两个服务都在位时注册，每个请求先过 `connection.requestRejection(req)`（Host/Origin 校验 + 浏览器令牌鉴权），返回 401/403 直接拒绝。此前本机任意网页都能改会话豁免、峰谷规则和暂停方式。
- 拿不到 `connection` 或它抛错时一律按拒绝处理（失败关闭），不退回到只检查 Host/Origin/回环地址。
- 请求体加 64 KiB 上限，超出返回 413；其余错误仍返回 400。
- 新增 `test/admission.test.mjs`：覆盖缺服务、读取抛错、`requestRejection` 抛错、放行与 401/403 透传五条路径。
- 适配 DSH 0.2.2-rc.2 的 `@deepseek-ai/dsh-client-connection` 服务约定（`requestRejection` 接收 `{ headers }`）。

## 0.3.2 — 2026-11-06

- 修复设置面板切换峰时策略时报 `Unexpected end of JSON input`：Host 启动顺序可能让 `webServer` 在插件 apply 时尚未就绪，导致设置路由根本没注册；改用 `ctx.inject(['webServer'], ...)` 后再挂载路由。
- 客户端对非 JSON/空响应改为显示 `HTTP <status>`，不再把浏览器 JSON 解析异常直接抛到面板底部。
- 已验证设置面板「立即暂停 / 完成当前轮后暂停」切换成功，路由返回 200。

## 0.3.1 — 2026-11-06

- 左侧会话行悬停操作新增盾牌按钮：直接在对话索引里豁免/取消豁免，豁免中的会话行保留盾牌标记。
- 输入框状态条新增「豁免本会话 / 取消豁免」按钮，不用打开设置面板即可切换当前对话。
- 设置面板的会话豁免列表新增搜索过滤，会话多时可按标题或 session id 查找。
- 设置接口的浏览器请求补 `credentials: same-origin`，确保桌面 Web 主机下开关生效。

## 0.3.0 — 2026-11-06

- 新增峰时策略 `pauseMode`：`pause-now` 立即暂停，`finish-turn` 完成当前轮后暂停；设置面板可切换。
- 子代理感知：会话有正在运行的子代理时先放行，子代理结束后再暂停父会话并记录，谷价开始自动恢复。
- 精确模型识别：按 `provider/model` 精确匹配，`peakPricedModels` 精确列表 + `exemptModels` 豁免；设置面板可逐模型开关。
- 新增设置面板（点击左栏计时打开）：峰时策略、模型管理、会话豁免、节假日同步状态。
- 会话豁免：`offpeak_guard exempt/unexempt` 或设置面板，可随时取消。
- 节假日动态识别：默认从公开节假日 API 同步当前/下一年，缓存到 `holidays.json`，失败回退内置 2026 列表；`holidaySource: builtin` 可完全离线。
- 新增环境变量：`DSH_OFFPEAK_PAUSE_MODE`、`DSH_OFFPEAK_HOLIDAY_SOURCE`、`DSH_OFFPEAK_HOLIDAY_API`、`DSH_OFFPEAK_PEAK_MODELS`。
- 状态 schema 扩展：等待中的任务、会话豁免、模型规则、峰时策略；兼容旧 `state.json`。

## 0.2.0 — 2026-11-05

- 默认规则改为 DeepSeek 官方峰谷：工作日 09:00–12:00、14:00–18:00 峰时，周末与**中国法定节假日全天**谷价；内置 2026 年节假日列表。
- 新增 `preset`：`auto` / `deepseek-official` / `workbuddy` / `custom`，按 provider 自动选择（WorkBuddy/CodeBuddy → workbuddy，其余 → 官方）。
- 新增 `Config` schema：DSH 设置页可直接修改时区、窗口、豁免模型、提醒阈值等。
- 新增 `DSH_OFFPEAK_*` 环境变量覆盖（优先级：环境变量 > 配置 > 默认），便于部署方统一注入。
- 状态工具与界面显示当前规则和节假日状态。

## 0.1.0 — 2026-11-05

- 首个公开版本。
- 时间识别：工作日 `09:00–12:00`、`14:00–18:00` 峰时，其余时间谷价 5 折（可配置窗口、星期、时区与折扣）。
- 模型识别：按会话真实请求头判断是否峰谷计价模型，支持逐模型豁免。
- 峰时自动暂停运行中的任务、停住峰时新任务；谷价开始自动恢复被中断的任务（保留待处理队列）。
- 错峰工作规划：`offpeak_plan` 把任务排进下一个谷价窗口，谷价时段自动执行。
- 界面：输入框下方峰谷状态条；左栏底部紧凑计时（临近峰价闪红、临近谷价闪绿），悬浮说明保持稳定不闪。
- 手动控制：`offpeak_guard` 的 `pause_now` / `resume_now` / `run_plans_now`。
