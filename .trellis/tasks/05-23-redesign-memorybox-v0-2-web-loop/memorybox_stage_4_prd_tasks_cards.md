# MemoryBox 阶段 4 PRD：任务转化 + 记忆卡片 + Review 后续行动

## 0. 阶段定位

**阶段名称：** Stage 4 — Tasks & Memory Cards  
**目标版本：** MemoryBox Web V0.3.4  
**前置条件：** Stage 1、Stage 2、Stage 3 基本完成  
**实现对象：** 当前 Next.js Web 原型  
**执行方式：** 交给 Codex 继续代工  
**本阶段关键词：** 资料转任务、生成记忆卡片、Review 后下一步行动、Apple Light、localStorage 闭环。

前面三个阶段已经完成：

```text
Stage 1：Capture -> Today -> Review 的最小闭环
Stage 2：Review 完成总结 + Space 详情 + Memory 搜索
Stage 3：Memory 详情页 + 单条资料操作
```

Stage 4 要解决的问题是：

```text
用户重新想起一条资料之后，如何把它变成“要做的事”或“可长期复习的知识”？
```

本阶段仍然只做 Web，不接真实后端、不接真实 AI、不做移动端、不做浏览器插件真实实现。

---

## 1. 本阶段目标

### 1.1 产品目标

让 MemoryBox 从“重新想起资料”进一步走向“资料转化”。

用户可以：

1. 从 Memory 详情页把资料转成 Task。
2. 从 Memory 详情页生成 Memory Card。
3. 在 Review 完成总结页看到推荐下一步。
4. 在 Tasks 页面查看由资料转化来的行动项。
5. 在 Cards 页面查看由资料转化来的记忆卡片。
6. 在本地 store 中保留 Task、Memory Card 和来源 Memory 的关系。

### 1.2 设计目标

延续 Apple Light 风格：

- 浅灰背景
- 白色卡片
- Apple 蓝主按钮
- 克制留白
- 清晰分组
- 少装饰
- 操作像 iOS/macOS 的轻量面板，不像复杂表单

### 1.3 技术目标

继续使用：

- Next.js App Router
- React client components
- localStorage store
- mock AI 生成规则
- 不引入真实 AI API
- 不引入真实后端

---

## 2. 本阶段范围

### 2.1 本阶段做

| 模块 | 是否做 | 说明 |
|---|---|---|
| Task 数据模型 | 做 | 本地任务对象 |
| Memory Card 数据模型 | 做 | 本地记忆卡片对象 |
| 资料转任务 | 做 | 从 Memory Detail 创建 Task |
| 资料生成记忆卡片 | 做 | 从 Memory Detail 创建 Card |
| Tasks 页面 | 做 | 查看和更新任务状态 |
| Cards 页面 | 做 | 查看记忆卡片 |
| Review 完成页下一步建议 | 做 | 根据本轮 action 推荐生成 Task / Card |
| 本地 store 增强 | 做 | 支持 tasks/cards/actions |
| Apple Light UI 延续 | 做 | 继续统一视觉 |

### 2.2 本阶段不做

- 真实 AI 生成任务
- 真实 AI 生成问答卡
- 任务提醒通知
- 卡片间隔复习算法
- 富文本编辑器
- 复杂任务管理
- 任务截止日期日历
- 拖拽排序
- 多人协作
- 后端同步
- 移动端

---

## 3. 核心用户路径

### 路径 A：从 Memory 详情转任务

```text
用户打开 Memory 详情
-> 点击“转为任务”
-> 系统打开 Task 创建 Sheet
-> 自动填入推荐任务标题和说明
-> 用户确认
-> 创建 Task
-> Task 出现在 Tasks 页面
```

### 路径 B：从 Memory 详情生成记忆卡片

```text
用户打开 Memory 详情
-> 点击“生成记忆卡片”
-> 系统打开 Memory Card Sheet
-> mock AI 生成一个问题和答案
-> 用户确认
-> 创建 Memory Card
-> Card 出现在 Cards 页面
```

### 路径 C：Review 完成后继续行动

```text
用户完成 Review
-> Summary 页面显示本轮处理结果
-> 系统推荐下一步：
   - 把高价值资料转任务
   - 把知识型资料生成卡片
-> 用户点击建议
-> 进入对应 Memory Detail 或直接创建 Task/Card
```

### 路径 D：查看任务和卡片

```text
用户进入 Tasks
-> 查看由资料转化来的任务
-> 标记 Todo / Doing / Done

用户进入 Cards
-> 查看由资料生成的记忆卡片
-> 标记 Easy / Again
```

---

## 4. 信息架构调整

### 4.1 新增导航

在 Sidebar / 顶部移动导航中新增：

| 导航 | 说明 |
|---|---|
| Tasks | 由资料转化来的行动项 |
| Cards | 由资料生成的记忆卡片 |

阶段 4 后的推荐导航：

```text
Today
Capture
Review
Spaces
Memory
Tasks
Cards
```

### 4.2 页面关系

```text
Memory Detail
  -> Create Task
  -> Create Card

Review Summary
  -> Suggested Next Actions
  -> Memory Detail / Create Task / Create Card

Tasks
  -> Source Memory Detail

Cards
  -> Source Memory Detail
```

---

## 5. 页面需求

## 5.1 Memory Detail 增强

### 页面目标

让单条资料可以转成任务或记忆卡片。

### 新增操作按钮

在 Memory Detail 的主操作区新增：

| 按钮 | 行为 |
|---|---|
| 转为任务 | 打开 Task 创建 Sheet |
| 生成记忆卡片 | 打开 Memory Card 创建 Sheet |

按钮优先级：

1. 加入 / 更换 Space
2. 重新安排复习
3. 转为任务
4. 生成记忆卡片
5. 移出主动记忆流
6. 归档

### 验收标准

- Memory Detail 可打开 Task 创建 Sheet。
- Memory Detail 可打开 Memory Card 创建 Sheet。
- 创建成功后显示轻反馈。
- 创建成功后 action log 记录操作。
- Task / Card 保留 sourceMemoryId。

---

## 5.2 Task 创建 Sheet

### 页面目标

让用户把资料快速转成一个可执行行动。

### 展示方式

Apple Light 风格 sheet。

### 字段

| 字段 | 说明 |
|---|---|
| taskTitle | 任务标题 |
| taskDescription | 任务说明 |
| sourceMemoryId | 来源资料 |
| status | todo / doing / done |
| spaceId | 可选，继承 Memory 的 spaceId |

### mock 生成规则

如果 item.title 包含：

- `PRD`：任务标题 = `把这条资料写进 PRD`
- `UI` / `截图`：任务标题 = `参考这条资料优化界面`
- `AI`：任务标题 = `提炼这条资料里的 AI 产品启发`
- 默认：任务标题 = `处理这条资料`

任务说明默认使用 item.summary。

### Sheet 内容

1. 标题：转为任务
2. 来源资料标题
3. 任务标题输入框
4. 任务说明 textarea
5. 状态默认 Todo
6. 创建按钮
7. 取消按钮

### 验收标准

- 默认生成可编辑任务标题。
- 默认生成可编辑任务说明。
- 点击创建后写入 localStorage。
- 创建后 Tasks 页面能看到。
- Task 里能回到 source Memory。

---

## 5.3 Memory Card 创建 Sheet

### 页面目标

让用户把资料中的知识点转成可复习卡片。

### 字段

| 字段 | 说明 |
|---|---|
| question | 问题 |
| answer | 答案 |
| sourceMemoryId | 来源资料 |
| difficulty | new / easy / again |
| nextReviewAt | 下次复习时间 |

### mock 生成规则

问题：

```text
这条资料最值得记住的观点是什么？
```

答案：

```text
{item.summary}
```

如果 item.why 存在，则答案补充：

```text
你当时保存它是因为：{item.why}
```

### Sheet 内容

1. 标题：生成记忆卡片
2. 来源资料标题
3. 问题输入框
4. 答案 textarea
5. 创建按钮
6. 取消按钮

### 验收标准

- 默认生成 question 和 answer。
- 用户可编辑。
- 点击创建后写入 localStorage。
- Cards 页面能看到。
- Card 里能回到 source Memory。

---

## 5.4 Tasks 页面

### 页面目标

展示由 Memory 转化来的行动项。

### 路由建议

```text
/tasks
```

### 页面结构

1. 页面标题
2. 状态分组或筛选
3. Task 列表
4. 空状态

### Task 卡片字段

| 字段 | 说明 |
|---|---|
| title | 任务标题 |
| description | 任务说明 |
| status | todo / doing / done |
| sourceMemoryTitle | 来源资料 |
| spaceName | 所属 Space |
| createdAt | 创建时间 |

### 状态操作

| 操作 | 行为 |
|---|---|
| 标记 Doing | status = doing |
| 标记 Done | status = done |
| 回到来源 Memory | 跳转到 Memory Detail |

### 空状态文案

```text
还没有任务。
当一条资料值得行动时，可以在 Memory 详情页把它转成任务。
```

### 验收标准

- 创建 Task 后出现在 Tasks 页面。
- Task 可以切换状态。
- Task 可以回到来源 Memory。
- localStorage 刷新后仍保留。

---

## 5.5 Cards 页面

### 页面目标

展示由 Memory 生成的记忆卡片。

### 路由建议

```text
/cards
```

### 页面结构

1. 页面标题
2. 卡片列表
3. 卡片正反面展示
4. Easy / Again 操作
5. 空状态

### Card 展示

正面：

```text
Question
```

反面：

```text
Answer
```

本阶段可以简单使用展开/收起，不做复杂翻卡动画。

### 操作

| 操作 | 行为 |
|---|---|
| Show Answer | 展开答案 |
| Easy | difficulty = easy，nextReviewAt = 7 天后 |
| Again | difficulty = again，nextReviewAt = 明天 |
| 回到来源 Memory | 跳转到 Memory Detail |

### 空状态文案

```text
还没有记忆卡片。
当一条资料值得长期记住时，可以在 Memory 详情页生成卡片。
```

### 验收标准

- 创建 Card 后出现在 Cards 页面。
- 可以展开答案。
- Easy / Again 会更新状态。
- Card 可以回到来源 Memory。
- localStorage 刷新后仍保留。

---

## 5.6 Review 完成页增强

### 页面目标

Review 完成后不仅告诉用户“完成了”，还要推荐下一步。

### 新增模块

```text
Recommended Next Actions
```

### 推荐规则

本阶段用本地 demo 规则：

| 条件 | 推荐 |
|---|---|
| action = added_to_space 且 item.priority = 高价值 | 建议转为任务 |
| item.tags 包含 知识管理 / AI / PRD | 建议生成记忆卡片 |
| action = review_later | 不推荐立即行动 |
| action = removed_from_flow | 不推荐行动 |

### 展示示例

```text
建议下一步：
1. 把《AI Agent 产品设计趋势》转成任务
2. 把《知识管理产品留存研究.pdf》生成记忆卡片
```

### 操作

- 点击“转为任务”进入对应 Memory Detail 并打开 Task Sheet，或者直接创建。
- 点击“生成卡片”进入对应 Memory Detail 并打开 Card Sheet，或者直接创建。

推荐实现：先进入 Memory Detail，再由用户确认创建。这样更符合小阶段开发。

### 验收标准

- Review Summary 显示 Recommended Next Actions。
- 至少能展示 1–2 条建议。
- 点击建议能进入对应 Memory Detail。
- 不需要一步直接创建。

---

## 6. 本地数据结构

## 6.1 Task

```ts
type MemoryTask = {
  id: string
  sourceMemoryId: string
  spaceId?: string | null
  title: string
  description: string
  status: 'todo' | 'doing' | 'done'
  createdAt: string
  updatedAt: string
}
```

## 6.2 Memory Card

```ts
type MemoryCard = {
  id: string
  sourceMemoryId: string
  question: string
  answer: string
  difficulty: 'new' | 'easy' | 'again'
  nextReviewAt: string
  createdAt: string
  updatedAt: string
}
```

## 6.3 MemoryActionLog 新增 action

```ts
type MemoryActionType =
  | 'space_changed'
  | 'review_rescheduled'
  | 'removed_from_flow'
  | 'restored_to_flow'
  | 'archived'
  | 'task_created'
  | 'card_created'
```

---

## 7. Store 函数需求

建议继续增强：

```text
app/lib/memoryStore.ts
```

### Tasks

```ts
getMemoryTasks(): MemoryTask[]
getTasksByMemoryId(memoryId: string): MemoryTask[]
createMemoryTask(input: {
  sourceMemoryId: string
  title: string
  description: string
  spaceId?: string | null
}): MemoryTask
updateMemoryTask(taskId: string, patch: Partial<MemoryTask>): MemoryTask[]
```

### Cards

```ts
getMemoryCards(): MemoryCard[]
getCardsByMemoryId(memoryId: string): MemoryCard[]
createMemoryCard(input: {
  sourceMemoryId: string
  question: string
  answer: string
}): MemoryCard
updateMemoryCard(cardId: string, patch: Partial<MemoryCard>): MemoryCard[]
```

### Suggested Next Actions

```ts
getReviewNextActions(actions: ReviewAction[]): ReviewNextAction[]
```

类型：

```ts
type ReviewNextAction = {
  id: string
  itemId: string
  type: 'create_task' | 'create_card'
  title: string
  reason: string
}
```

---

## 8. Codex 实施任务拆解

### Task 1：增强 memoryStore

修改：

```text
app/lib/memoryStore.ts
```

新增：

- MemoryTask 类型
- MemoryCard 类型
- createMemoryTask
- updateMemoryTask
- getMemoryTasks
- getTasksByMemoryId
- createMemoryCard
- updateMemoryCard
- getMemoryCards
- getCardsByMemoryId
- getReviewNextActions

要求：

- TypeScript 类型清晰。
- 不破坏 Stage 1 / 2 / 3 已有 store。
- localStorage 兼容旧数据。
- lint 通过。

---

### Task 2：Memory Detail 增加 Task / Card 操作

修改：

```text
app/memory/[itemId]/page.tsx
```

或当前 detail 组件。

新增：

- “转为任务”按钮
- “生成记忆卡片”按钮
- Task 创建 Sheet
- Card 创建 Sheet
- 创建成功反馈
- action log 记录

---

### Task 3：新增 Tasks 页面

新增：

```text
app/tasks/page.tsx
```

要求：

- 展示所有 tasks。
- 支持 todo / doing / done 状态切换。
- 能回到来源 Memory。
- 空状态清楚。
- Apple Light 风格。

---

### Task 4：新增 Cards 页面

新增：

```text
app/cards/page.tsx
```

要求：

- 展示所有 cards。
- 支持 Show Answer。
- 支持 Easy / Again。
- 能回到来源 Memory。
- 空状态清楚。
- Apple Light 风格。

---

### Task 5：Review Summary 增强

修改：

```text
app/review/page.tsx
```

要求：

- Review 完成页增加 Recommended Next Actions。
- 根据本轮 actions 生成建议。
- 点击建议进入对应 Memory Detail。
- 不要求直接创建任务/卡片。

---

### Task 6：导航更新

修改：

```text
AppShell / Sidebar / Mobile tabs
```

新增：

- Tasks
- Cards

要求：

- 不破坏现有导航。
- 移动宽度下能横向滚动。
- Active 状态保持 Apple Light 风格。

---

## 9. 视觉验收

- 延续 Apple Light 风格。
- Tasks / Cards 页面不做复杂管理后台。
- Sheet 简洁轻量。
- 主操作使用 Apple 蓝。
- 次操作使用白底细边框。
- 页面留白充足。
- 中文不乱码。
- 移动宽度下可阅读。

---

## 10. 技术验收

- `npm run lint` 通过。
- 不引入真实后端。
- 不引入真实 AI。
- 不破坏现有 routes。
- localStorage 刷新后仍保留 tasks/cards。
- Task 可以更新状态。
- Card 可以展开答案并更新 difficulty。
- Task/Card 可以回到 source Memory。
- Review Summary 能生成推荐下一步。

---

## 11. Definition of Done

本阶段完成后，用户可以：

1. 在 Memory Detail 中点击“转为任务”。
2. 创建一个来自 Memory 的 Task。
3. 在 Tasks 页面看到该 Task。
4. 修改 Task 状态。
5. 从 Task 回到来源 Memory。
6. 在 Memory Detail 中点击“生成记忆卡片”。
7. 创建一个来自 Memory 的 Card。
8. 在 Cards 页面看到该 Card。
9. 展开 Card 答案。
10. 标记 Easy / Again。
11. 从 Card 回到来源 Memory。
12. Review 完成页显示下一步建议。

完成 Stage 4 后，再进入 Stage 5：

```text
Stage 5：真实内容抓取准备 + URL metadata mock + Capture 体验升级
```
