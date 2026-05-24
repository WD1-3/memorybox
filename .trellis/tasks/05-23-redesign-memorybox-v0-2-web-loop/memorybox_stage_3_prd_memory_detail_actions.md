# MemoryBox 阶段 3 PRD：Memory 详情页 + 单条资料操作闭环

## 0. 阶段定位

**阶段名称：** Stage 3 — Memory Detail & Item Actions  
**目标版本：** MemoryBox Web V0.3.3  
**前置条件：** Stage 1、Stage 2 基本完成  
**实现对象：** 当前 Next.js Web 原型  
**执行方式：** 交给 Codex 继续代工  
**本阶段关键词：** 单条资料详情、操作闭环、重新安排复习、手动加入 Space、归档、Apple Light。

Stage 1 已完成：

```text
Capture 保存资料 -> Today 解释为什么回来 -> Review 做明确决策 -> 本地状态写入
```

Stage 2 已补齐：

```text
Review 完成总结 -> Space 详情页 -> Memory 搜索增强
```

Stage 3 要解决的问题是：

```text
用户点开一条 Memory 后，如何理解它、处理它、重新安排它？
```

本阶段继续只做 Web，不做真实后端、不做真实 AI、不做移动端、不做浏览器插件真实实现。

---

## 1. 本阶段目标

### 1.1 产品目标

让用户可以围绕单条资料完成完整操作：

1. 从 Memory / Space / Today 打开 Memory 详情。
2. 在详情页看到资料的保存原因、摘要、标签、Space、Review 状态。
3. 手动把资料加入或移动到某个 Smart Space。
4. 手动重新安排复习时间。
5. 手动移出主动记忆流或恢复。
6. 手动归档。
7. 所有操作都写入本地 store，并能在 Memory / Space / Review 中体现。

### 1.2 设计目标

继续保持 Apple Light 风格：

- 浅灰背景 `#F5F5F7`
- 白色卡片
- Apple 蓝主操作 `#007AFF`
- 系统字体
- 大圆角
- 轻阴影
- 清晰分组
- 克制色彩
- 详情页像 iOS / macOS 的信息面板，不像后台表单

### 1.3 技术目标

继续使用：

- Next.js App Router
- 当前本地 localStorage store
- Client-side mock data
- 不引入真实 backend
- 不引入真实 AI

---

## 2. 本阶段范围

### 2.1 本阶段做

| 模块 | 是否做 | 说明 |
|---|---|---|
| Memory 详情页 | 做 | 单条资料详情展示 |
| Memory 详情入口 | 做 | Memory 卡片、Space 详情、Today 最近记忆均可打开 |
| 手动加入 Space | 做 | 通过 sheet / panel 选择 Space |
| 重新安排复习 | 做 | 今天 / 3 天后 / 7 天后 / 30 天后 / 不再提醒 |
| 移出 / 恢复主动记忆流 | 做 | active 状态切换 |
| 归档 | 做 | status = archived |
| 操作历史 | 轻量做 | 记录 item action log |
| local store 增强 | 做 | 支持 item actions |
| 详情页空/找不到状态 | 做 | item 不存在时展示回退 |

### 2.2 本阶段不做

- 真实 AI 详情总结
- 网页正文抓取
- PDF 预览器
- OCR
- 真实任务系统
- 真实记忆卡片系统
- 多选批量操作
- 拖拽移动 Space
- Space 编辑/删除
- 登录和云同步
- 移动端

---

## 3. 核心用户路径

### 路径 A：从 Memory 搜索结果打开详情

```text
用户进入 Memory
-> 搜索“AI 工作流”
-> 看到匹配结果和匹配原因
-> 点击某条 Memory
-> 进入详情页
-> 查看 why / summary / tags / space / review 状态
-> 决定加入 Space 或重新安排复习
```

### 路径 B：从 Space 详情打开资料

```text
用户进入 Spaces
-> 打开「产品调研」
-> 点击空间内某条资料
-> 进入 Memory 详情
-> 看到它为什么属于这个 Space
-> 可移动到其他 Space 或重新安排复习
```

### 路径 C：重新安排复习

```text
用户打开 Memory 详情
-> 点击“重新安排复习”
-> 选择 3 天后 / 7 天后 / 30 天后 / 不再提醒
-> 更新 nextReviewAt
-> 记录 action log
-> 资料从 Review 队列中消失或在未来重新出现
```

### 路径 D：手动加入 Space

```text
用户打开 Memory 详情
-> 点击“加入 Space”
-> 选择一个 Smart Space
-> 更新 item.spaceId
-> Space count 更新
-> Space 详情页能看到该资料
```

---

## 4. 页面需求

## 4.1 Memory Detail 页面

### 页面目标

让用户打开单条资料后，快速理解：

```text
这是什么？
我当时为什么保存？
现在属于哪里？
下一次什么时候再出现？
我下一步可以怎么处理？
```

### 路由建议

```text
/memory/[itemId]
```

如果当前阶段暂时不想新增动态路由，也可以先使用 selectedItemId + detail state 方式实现。但推荐使用 App Router 动态路由，为后续真实产品做准备。

### 页面结构

1. 返回按钮
2. 顶部标题区
3. 类型 / 来源 / 保存时间
4. 保存原因 Why
5. AI-like 摘要 Summary
6. Tags
7. 当前 Space
8. Review 状态
9. 主操作区
10. 操作历史

### 顶部标题区

字段：

- title
- type
- source
- priority
- status

示例：

```text
AI Agent 产品设计趋势：从工具到工作流
网页 · Safari · 3 天前保存
```

### 保存原因区块

标题：

```text
为什么保存
```

内容使用 item.why。

### 摘要区块

标题：

```text
一句话摘要
```

内容使用 item.summary。

### 当前 Space 区块

展示：

```text
当前空间：产品调研
AI 推荐原因：它和你最近反复保存的 AI 工作流、复习机制、三端统一相关。
```

如果没有 spaceId，则展示：

```text
还没有加入任何 Space。
AI 建议加入：产品调研。
```

### Review 状态区块

展示：

| 状态 | 文案 |
|---|---|
| nextReviewAt = due | 今天需要复习 |
| future date | 将在 X 天后重新出现 |
| active = false | 已移出主动记忆流 |
| status = archived | 已归档 |

### 主操作按钮

| 按钮 | 行为 |
|---|---|
| 加入 / 更换 Space | 打开 Space 选择 sheet |
| 重新安排复习 | 打开 Review schedule sheet |
| 移出主动记忆流 | active = false |
| 恢复主动记忆流 | active = true，nextReviewAt = due |
| 归档 | status = archived |
| 返回 Memory | 回到 Memory 页面 |

### 验收标准

- 用户能从 Memory 卡片打开详情。
- 用户能从 Space 详情打开详情。
- 详情页能展示 why、summary、tags、space、review 状态。
- 点击加入 Space 后，spaceId 被更新。
- 点击重新安排复习后，nextReviewAt 被更新。
- 点击移出主动记忆流后，active = false。
- 点击恢复后，active = true。
- 点击归档后，status = archived。
- 所有操作后页面状态立即更新。

---

## 4.2 Space 选择 Sheet

### 页面目标

让用户快速将资料加入某个 Smart Space。

### 展示方式

Apple Light 风格的右侧 panel 或居中 sheet。

### 内容

1. 标题：选择 Space
2. 当前 Memory 标题
3. Space 列表
4. 每个 Space 显示：
   - name
   - desc
   - 当前资料数
   - AI recommended 标识
5. 取消按钮

### 交互规则

- 点击 Space 后立即更新 item.spaceId。
- 关闭 sheet。
- 显示轻反馈：已加入「xxx」。
- Space count 更新。
- 如果选择的是当前 Space，按钮可显示“已在此空间”。

### 验收标准

- Sheet 不像复杂表单。
- 点击一次即可加入 Space。
- 更新后详情页当前 Space 立即变化。
- Space 详情页可以看到该 item。

---

## 4.3 Review Schedule Sheet

### 页面目标

让用户手动决定这条资料什么时候重新出现。

### 选项

| 选项 | 数据行为 |
|---|---|
| 今天 | nextReviewAt = today / due |
| 3 天后 | nextReviewAt = today + 3 days |
| 7 天后 | nextReviewAt = today + 7 days |
| 30 天后 | nextReviewAt = today + 30 days |
| 不再主动提醒 | active = false |

### 展示方式

Apple Light 风格 sheet。

### 验收标准

- 点击选项后立即更新状态。
- Review 状态区块文案更新。
- 如果选择“不再主动提醒”，active = false。
- 如果选择未来日期，item 不再出现在今日 Review 队列。

---

## 4.4 Action Log 操作历史

### 目标

让本地 demo 更像真实产品，帮助后续调试。

### 数据结构

```ts
type MemoryActionLog = {
  id: string
  itemId: string
  action:
    | 'space_changed'
    | 'review_rescheduled'
    | 'removed_from_flow'
    | 'restored_to_flow'
    | 'archived'
  label: string
  metadata?: Record<string, string>
  createdAt: string
}
```

### 展示

在详情页底部展示最近 5 条操作：

```text
刚刚 · 加入 Space：产品调研
2 分钟前 · 重新安排复习：3 天后
```

### 验收标准

- 每次详情页操作都记录 log。
- 详情页能看到最近操作。
- 不需要做复杂筛选或清空功能。

---

## 5. 本地数据层增强

### 5.1 需要新增或确认的函数

```ts
getMemoryItemById(itemId: string): MemoryItem | undefined
updateMemoryItem(itemId: string, patch: Partial<MemoryItem>): MemoryItem[]
setMemorySpace(itemId: string, spaceId: string): void
rescheduleMemory(itemId: string, option: 'today' | '3d' | '7d' | '30d' | 'off'): void
removeMemoryFromFlow(itemId: string): void
restoreMemoryToFlow(itemId: string): void
archiveMemory(itemId: string): void
recordMemoryActionLog(log: MemoryActionLog): void
getMemoryActionLogs(itemId: string): MemoryActionLog[]
```

### 5.2 MemoryItem 需要确认字段

```ts
type MemoryItem = {
  id: string
  type: 'link' | 'text' | 'pdf' | 'image' | 'voice' | 'quote'
  title: string
  source?: string
  rawInput?: string
  why: string
  summary: string
  tags: string[]
  recommendedSpaceId?: string
  spaceId?: string | null
  active: boolean
  status?: 'active' | 'archived'
  nextReviewAt: string
  createdAt: string
  updatedAt: string
}
```

### 5.3 SmartSpace 需要确认字段

```ts
type SmartSpace = {
  id: string
  name: string
  desc: string
  reason?: string
  insight?: string
  createdBy: 'ai' | 'user'
  createdAt: string
}
```

### 5.4 注意事项

- 不要在 SSR 阶段直接访问 `window` 或 `localStorage`。
- localStorage 数据要兼容 Stage 1 / Stage 2 的 demo data。
- 如果 item.status 不存在，默认视为 `active`。
- 如果 item.spaceId 不存在，展示推荐 Space。
- 不引入真实后端。
- 不引入真实 AI。

---

## 6. 页面入口改造

### 6.1 Memory 页面

Memory card 点击后进入详情。

如果用路由：

```text
/memory/[itemId]
```

如果用 state：

```text
setSelectedItemId(item.id)
setTab('memoryDetail')
```

推荐优先用动态路由。

### 6.2 Space 详情页

Space 里的 Memory card 点击后进入详情。

### 6.3 Today 页面

最近记忆卡可以点击进入详情。

### 6.4 Review 完成总结页

本轮处理记录里的 item 可以点击进入详情。

---

## 7. Codex 实施任务拆解

### Task 1：增强 memoryStore

修改：

```text
app/lib/memoryStore.ts
```

新增：

- getMemoryItemById
- setMemorySpace
- rescheduleMemory
- removeMemoryFromFlow
- restoreMemoryToFlow
- archiveMemory
- recordMemoryActionLog
- getMemoryActionLogs

要求：

- TypeScript 类型清晰。
- 不破坏 Stage 1 / Stage 2 已有函数。
- localStorage 兼容旧数据。
- lint 通过。

---

### Task 2：新增 Memory Detail 页面

推荐新增：

```text
app/memory/[itemId]/page.tsx
```

要求：

- 能读取 itemId。
- 找不到 item 时显示空状态。
- 展示标题、why、summary、tags、space、review 状态。
- 有主要操作按钮。
- 保持 Apple Light 风格。

---

### Task 3：实现 Space 选择 Sheet

可作为组件：

```text
app/components/SpacePickerSheet.tsx
```

要求：

- 传入 itemId。
- 展示 spaces。
- 点击 Space 后更新 item.spaceId。
- 关闭 sheet。
- 记录 action log。

---

### Task 4：实现 Review Schedule Sheet

可作为组件：

```text
app/components/ReviewScheduleSheet.tsx
```

要求：

- 支持 today / 3d / 7d / 30d / off。
- 更新 nextReviewAt 或 active。
- 记录 action log。
- 关闭 sheet 后详情页状态更新。

---

### Task 5：改造入口页面卡片点击

修改：

```text
app/memory/page.tsx
app/spaces/[spaceId]/page.tsx
app/page.tsx
app/review/page.tsx
```

要求：

- Memory card 可进入详情。
- Space item 可进入详情。
- Today 最近记忆可进入详情。
- Review summary 的 item 可进入详情。

---

## 8. 视觉验收

- 延续 Apple Light 风格。
- 详情页不做后台表单。
- 主要信息使用分组卡片。
- 操作按钮不堆满页面。
- Sheet 简洁轻量。
- 不出现大面积深色模块。
- 不出现强渐变。
- 中文不乱码。
- 移动宽度下可正常阅读。

---

## 9. 技术验收

- `npm run lint` 通过。
- 不引入真实后端。
- 不引入真实 AI。
- 不破坏现有 routes。
- 新增动态路由可以正常访问。
- localStorage 刷新后仍保留状态。
- Space count 在变更 Space 后更新。
- Review 队列在 reschedule / off 后更新。
- archived item 不再作为普通 active item 展示，或至少有 archived 标识。

---

## 10. Definition of Done

本阶段完成后，用户可以：

1. 从 Memory 打开一条资料详情。
2. 从 Space 详情打开一条资料详情。
3. 查看资料的保存原因、摘要、Space、Review 状态。
4. 手动更换 Space。
5. 手动重新安排复习。
6. 将资料移出主动记忆流。
7. 恢复主动记忆流。
8. 归档资料。
9. 在详情页看到最近操作历史。
10. 刷新页面后状态仍保留。

完成 Stage 3 后，再进入 Stage 4：

```text
Stage 4：任务转化 + 记忆卡片生成 + Review 完成后的下一步行动
```
