# MemoryBox 阶段 4.5 PRD：维护性重整 + 数据导入导出 + 防屎山基座

## 0. 阶段定位

**阶段名称：** Stage 4.5 — Maintainability & Personal Data Foundation  
**目标版本：** MemoryBox Web V0.3.5  
**前置条件：** Stage 1、Stage 2、Stage 3、Stage 4 基本完成  
**实现对象：** 当前 Next.js Web 原型  
**执行方式：** 交给 Codex 继续代工  
**本阶段关键词：** 防屎山、类型集中、Store 拆分、UI 组件统一、导入导出、设置页、数据安全、个人可用。

前面阶段已经完成了产品核心功能雏形：

```text
Stage 1：Capture -> Today -> Review 最小闭环
Stage 2：Review 完成总结 + Space 详情 + Memory 搜索
Stage 3：Memory 详情页 + 单条资料操作
Stage 4：Tasks + Cards + Review 后续行动
```

现在不能继续无脑加新功能。

Stage 4.5 的目标是先稳住项目：

```text
不加大功能，先让项目结构清晰、数据可备份、状态可恢复、后续开发不变成屎山。
```

本阶段继续只做 Web，不接真实后端、不接真实 AI、不做移动端、不做浏览器插件真实实现。

---

## 1. 为什么现在要做 Stage 4.5

这个项目现在已经有多个核心对象：

- MemoryItem
- SmartSpace
- ReviewAction
- MemoryTask
- MemoryCard
- MemoryActionLog

如果继续添加 AI、浏览器插件、PWA、URL 抓取等能力，而不先整理数据层和组件层，后面很容易出现：

1. store 文件越来越大。
2. 类型定义散落在页面里。
3. 页面重复写 Button / Card / EmptyState。
4. localStorage 数据结构改坏后无法恢复。
5. demo 数据和真实数据混在一起。
6. 没有导入导出，真实使用后数据容易丢。
7. 每次加新功能都要改一堆旧页面。

所以本阶段是“个人可用基座”，不是功能扩张阶段。

---

## 2. 本阶段目标

### 2.1 产品目标

让 MemoryBox 具备个人长期使用的最低安全感：

1. 可以导出全部数据。
2. 可以导入备份数据。
3. 可以重置 demo 数据。
4. 可以看到当前数据统计。
5. 可以管理归档数据。
6. 所有页面都有空状态和错误状态。
7. 真实使用时不担心数据突然消失。

### 2.2 技术目标

让项目后续继续迭代时不容易变乱：

1. 类型集中管理。
2. store 按领域拆分。
3. localStorage 读写统一封装。
4. demo seed 独立管理。
5. UI 基础组件统一。
6. 页面只负责组合，不直接堆业务存储逻辑。
7. 增加 schemaVersion，为未来数据迁移做准备。

### 2.3 设计目标

延续 Apple Light 风格：

- 浅灰背景
- 白色卡片
- Apple 蓝主按钮
- 大圆角
- 轻阴影
- 克制留白
- 设置页不做后台管理风
- 数据管理操作要清晰、可信、可逆

---

## 3. 本阶段范围

### 3.1 本阶段做

| 模块 | 是否做 | 说明 |
|---|---|---|
| 类型集中管理 | 做 | 所有核心类型放到 `lib/types` |
| Store 拆分 | 做 | 按 memory / space / review / task / card / actionLog 拆分 |
| Storage 封装 | 做 | 统一 localStorage 读写、防 SSR 报错 |
| Seed 管理 | 做 | demo data 独立，支持 reset |
| Settings 页面 | 做 | 数据管理入口 |
| Export JSON | 做 | 导出全部本地数据 |
| Import JSON | 做 | 从 JSON 恢复数据 |
| Reset demo data | 做 | 一键重置演示数据 |
| Archive 视图 | 做 | 查看 archived Memory |
| EmptyState 组件 | 做 | 所有页面统一空状态 |
| ErrorState 组件 | 做 | item/space/task/card 不存在时展示 |
| UI 组件统一 | 做 | Button / Card / Badge / Sheet / PageHeader / EmptyState |
| schemaVersion | 做 | 为未来迁移准备 |

### 3.2 本阶段不做

- 真实 AI
- 真实后端
- IndexedDB 迁移
- 浏览器插件
- PWA
- 移动端
- 自动云同步
- 登录注册
- 复杂权限
- 数据加密
- 全文搜索重构
- URL 真实 metadata 抓取

---

## 4. 推荐目录结构

目标是让项目开始从“页面堆功能”变成“有领域边界的可维护项目”。

推荐结构：

```text
app/
  page.tsx
  capture/
    page.tsx
  review/
    page.tsx
  memory/
    page.tsx
    [itemId]/
      page.tsx
  spaces/
    page.tsx
    [spaceId]/
      page.tsx
  tasks/
    page.tsx
  cards/
    page.tsx
  settings/
    page.tsx

components/
  ui/
    Button.tsx
    Card.tsx
    Badge.tsx
    Sheet.tsx
    PageHeader.tsx
    EmptyState.tsx
    ErrorState.tsx
    ConfirmDialog.tsx
  memory/
    MemoryCard.tsx
    MemoryDetailPanel.tsx
  spaces/
    SpaceCard.tsx
  review/
    ReviewCard.tsx
    ReviewSummary.tsx
  tasks/
    TaskCard.tsx
  cards/
    MemoryCardReview.tsx

lib/
  types/
    memory.ts
    space.ts
    review.ts
    task.ts
    card.ts
    actionLog.ts
    storage.ts
  store/
    storageClient.ts
    memoryStore.ts
    spaceStore.ts
    reviewStore.ts
    taskStore.ts
    cardStore.ts
    actionLogStore.ts
    appDataStore.ts
    seed.ts
    migrations.ts
  utils/
    date.ts
    id.ts
    export.ts
    import.ts
```

---

## 5. 数据模型统一

## 5.1 AppData 总结构

新增统一数据根对象：

```ts
type MemoryBoxAppData = {
  schemaVersion: number
  exportedAt?: string
  memories: MemoryItem[]
  spaces: SmartSpace[]
  reviewActions: ReviewAction[]
  tasks: MemoryTask[]
  cards: MemoryCard[]
  actionLogs: MemoryActionLog[]
  settings: AppSettings
}
```

### 说明

以后导入导出都围绕 `MemoryBoxAppData`，不要各个 store 分散导出。

---

## 5.2 MemoryItem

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
  status: 'active' | 'archived'
  nextReviewAt: string
  createdAt: string
  updatedAt: string
}
```

---

## 5.3 SmartSpace

```ts
type SmartSpace = {
  id: string
  name: string
  desc: string
  reason?: string
  insight?: string
  createdBy: 'ai' | 'user'
  createdAt: string
  updatedAt?: string
}
```

---

## 5.4 ReviewAction

```ts
type ReviewAction = {
  id: string
  itemId: string
  action:
    | 'added_to_space'
    | 'review_later'
    | 'removed_from_flow'
  previousReviewAt?: string
  nextReviewAt?: string
  spaceId?: string
  createdAt: string
}
```

---

## 5.5 MemoryTask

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

---

## 5.6 MemoryCard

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

---

## 5.7 MemoryActionLog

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
    | 'task_created'
    | 'card_created'
  label: string
  metadata?: Record<string, string>
  createdAt: string
}
```

---

## 5.8 AppSettings

```ts
type AppSettings = {
  theme: 'apple-light'
  reviewDailyLimit: number
  backupReminderEnabled: boolean
  lastExportedAt?: string
}
```

---

## 6. Storage 封装

### 6.1 新增文件

```text
lib/store/storageClient.ts
```

### 6.2 目标

统一处理：

- localStorage 是否可用
- SSR 阶段不能访问 window
- JSON parse 错误兜底
- schemaVersion 读取
- 写入时自动 stringify

### 6.3 函数建议

```ts
const STORAGE_KEY = 'memorybox_app_data'

export function canUseBrowserStorage(): boolean

export function loadAppData(): MemoryBoxAppData

export function saveAppData(data: MemoryBoxAppData): void

export function clearAppData(): void
```

### 6.4 验收标准

- 页面 SSR 不报 `window is not defined`。
- localStorage 数据损坏时不会白屏。
- 读取失败时回退到 demo seed。
- 所有 store 通过 storageClient 读写，不直接访问 localStorage。

---

## 7. Store 拆分

### 7.1 appDataStore

文件：

```text
lib/store/appDataStore.ts
```

职责：

- 获取完整 AppData
- 保存完整 AppData
- 初始化 demo data
- reset demo data
- import data
- export data

函数：

```ts
getAppData(): MemoryBoxAppData
setAppData(data: MemoryBoxAppData): void
resetDemoData(): MemoryBoxAppData
exportAppData(): string
importAppData(json: string): MemoryBoxAppData
```

---

### 7.2 memoryStore

职责：

- Memory CRUD
- archive / restore
- search
- get by space
- due review items

函数：

```ts
getMemoryItems(): MemoryItem[]
getMemoryItemById(id: string): MemoryItem | undefined
createMemoryItem(input: CreateMemoryInput): MemoryItem
updateMemoryItem(id: string, patch: Partial<MemoryItem>): MemoryItem
archiveMemory(id: string): void
restoreArchivedMemory(id: string): void
getArchivedMemories(): MemoryItem[]
searchMemories(query: string): SearchResult[]
getDueReviewItems(limit?: number): MemoryItem[]
getItemsBySpace(spaceId: string): MemoryItem[]
```

---

### 7.3 spaceStore

```ts
getSmartSpaces(): SmartSpace[]
getSpaceById(id: string): SmartSpace | undefined
getSpaceCount(spaceId: string): number
```

---

### 7.4 taskStore

```ts
getMemoryTasks(): MemoryTask[]
getTaskById(id: string): MemoryTask | undefined
createMemoryTask(input: CreateTaskInput): MemoryTask
updateMemoryTask(id: string, patch: Partial<MemoryTask>): MemoryTask
getTasksByMemoryId(memoryId: string): MemoryTask[]
```

---

### 7.5 cardStore

```ts
getMemoryCards(): MemoryCard[]
getCardById(id: string): MemoryCard | undefined
createMemoryCard(input: CreateCardInput): MemoryCard
updateMemoryCard(id: string, patch: Partial<MemoryCard>): MemoryCard
getCardsByMemoryId(memoryId: string): MemoryCard[]
```

---

### 7.6 reviewStore

```ts
getReviewActions(): ReviewAction[]
recordReviewAction(action: ReviewAction): void
getRecentReviewActions(limit?: number): ReviewAction[]
getReviewSummary(actions: ReviewAction[]): ReviewSummary
getReviewNextActions(actions: ReviewAction[]): ReviewNextAction[]
```

---

### 7.7 actionLogStore

```ts
getMemoryActionLogs(memoryId: string): MemoryActionLog[]
recordMemoryActionLog(log: MemoryActionLog): void
```

---

## 8. Seed 与 Migration

## 8.1 seed.ts

新增：

```text
lib/store/seed.ts
```

职责：

- 初始化 demo spaces
- 初始化 demo memories
- 初始化空 tasks/cards/actionLogs
- 统一 demo data，不散落在页面里

函数：

```ts
createSeedAppData(): MemoryBoxAppData
```

---

## 8.2 migrations.ts

新增：

```text
lib/store/migrations.ts
```

职责：

- 判断旧数据 schemaVersion
- 补齐缺失字段
- 未来升级 IndexedDB 或真实后端前降低风险

函数：

```ts
migrateAppData(raw: unknown): MemoryBoxAppData
```

### 当前迁移规则

| 旧数据问题 | 处理方式 |
|---|---|
| 没有 schemaVersion | 视为 v1，补 schemaVersion |
| item.status 不存在 | 默认 `active` |
| tasks 不存在 | 默认 `[]` |
| cards 不存在 | 默认 `[]` |
| actionLogs 不存在 | 默认 `[]` |
| settings 不存在 | 使用默认 settings |

---

## 9. UI 组件统一

## 9.1 必须抽出的组件

```text
components/ui/Button.tsx
components/ui/Card.tsx
components/ui/Badge.tsx
components/ui/Sheet.tsx
components/ui/PageHeader.tsx
components/ui/EmptyState.tsx
components/ui/ErrorState.tsx
components/ui/ConfirmDialog.tsx
```

### 组件原则

- 不要引入新 UI 框架。
- 保持 Tailwind CSS。
- 延续 Apple Light 风格。
- 页面不再重复定义 Button/Card/Badge。

---

## 10. Settings 页面

### 10.1 路由

```text
/settings
```

### 10.2 页面目标

提供个人数据管理入口。

### 10.3 页面结构

1. 页面标题
2. 数据概览
3. 导出数据
4. 导入数据
5. 重置 demo 数据
6. 归档入口
7. 当前 schemaVersion
8. 最近导出时间

### 10.4 数据概览

展示：

| 指标 | 来源 |
|---|---|
| Memories | memories.length |
| Spaces | spaces.length |
| Tasks | tasks.length |
| Cards | cards.length |
| Archived | memories.filter(status = archived).length |
| Review Actions | reviewActions.length |

### 10.5 导出数据

按钮：

```text
导出 JSON 备份
```

行为：

- 调用 `exportAppData()`
- 生成 `.json` 文件下载
- 文件名示例：

```text
memorybox-backup-2026-05-24.json
```

### 10.6 导入数据

按钮：

```text
导入 JSON 备份
```

行为：

- 选择 JSON 文件
- parse
- migrate
- 写入 localStorage
- 显示导入成功
- 刷新页面或重新加载 state

### 10.7 重置 demo 数据

按钮：

```text
重置 Demo 数据
```

行为：

- 打开 ConfirmDialog
- 用户确认后调用 `resetDemoData()`
- 清空当前数据并恢复 seed

确认文案：

```text
这会清空当前本地数据，并恢复演示数据。建议先导出备份。
```

### 10.8 验收标准

- 可以导出 JSON。
- 可以导入 JSON。
- 导入非法 JSON 时显示错误，不白屏。
- 可以重置 demo 数据。
- 设置页展示当前数据统计。
- 设置页保持 Apple Light 风格。

---

## 11. Archived 视图

### 11.1 路由建议

可以先放在 Settings 内：

```text
/settings/archived
```

或者作为 Settings 页面里的一个区块。

### 11.2 页面目标

让归档不是删除，用户可以找回。

### 11.3 展示字段

- title
- source
- why
- archived status
- restore 按钮

### 11.4 操作

| 操作 | 行为 |
|---|---|
| 恢复 | status = active，active = true |
| 查看详情 | 进入 Memory Detail |

### 11.5 验收标准

- Archived item 不在普通 Memory 主列表中突出展示。
- Archived item 可以在设置页找到。
- Archived item 可以恢复。
- 恢复后重新出现在 Memory。

---

## 12. Empty / Error 状态

### 12.1 EmptyState 统一组件

Props：

```ts
type EmptyStateProps = {
  title: string
  description: string
  actionLabel?: string
  onAction?: () => void
}
```

### 12.2 页面空状态文案

| 页面 | 空状态 |
|---|---|
| Memory | 还没有记忆。先保存一个链接或想法。 |
| Review | 今天没有需要复习的资料。 |
| Spaces | 保存更多资料后，AI 会建议主题空间。 |
| Tasks | 还没有任务。可以在 Memory 详情页把资料转成任务。 |
| Cards | 还没有记忆卡片。可以在 Memory 详情页生成卡片。 |
| Archived | 还没有归档资料。 |

### 12.3 ErrorState 统一组件

Props：

```ts
type ErrorStateProps = {
  title: string
  description: string
  actionLabel?: string
  onAction?: () => void
}
```

### 12.4 错误状态场景

| 场景 | 文案 |
|---|---|
| item 不存在 | 找不到这条 Memory。它可能已被删除或数据已重置。 |
| space 不存在 | 找不到这个 Space。 |
| task 不存在 | 找不到这个 Task。 |
| card 不存在 | 找不到这张 Card。 |
| 导入失败 | 文件格式不正确，请选择 MemoryBox 导出的 JSON 文件。 |
| storage 读取失败 | 本地数据读取失败，已回退到演示数据。 |

---

## 13. Codex 实施任务拆解

### Task 1：新增统一类型文件

新增：

```text
lib/types/*.ts
```

要求：

- 把 MemoryItem / SmartSpace / ReviewAction / MemoryTask / MemoryCard / MemoryActionLog / AppSettings / AppData 集中定义。
- 页面和 store 从统一类型导入。
- 不再在多个页面重复定义类型。

---

### Task 2：新增 storageClient

新增：

```text
lib/store/storageClient.ts
```

要求：

- 封装 localStorage 读写。
- 防 SSR 报错。
- JSON parse 失败有兜底。
- 所有 store 使用该 client。

---

### Task 3：新增 seed 与 migration

新增：

```text
lib/store/seed.ts
lib/store/migrations.ts
```

要求：

- demo data 从页面中移出。
- 支持 schemaVersion。
- 兼容旧数据结构。
- 缺失字段自动补齐。

---

### Task 4：拆分 Store

新增或重构：

```text
lib/store/appDataStore.ts
lib/store/memoryStore.ts
lib/store/spaceStore.ts
lib/store/reviewStore.ts
lib/store/taskStore.ts
lib/store/cardStore.ts
lib/store/actionLogStore.ts
```

要求：

- 每个 store 负责一个领域。
- 不要让一个 store 无限膨胀。
- 不破坏现有页面行为。

---

### Task 5：抽取 UI 基础组件

新增：

```text
components/ui/Button.tsx
components/ui/Card.tsx
components/ui/Badge.tsx
components/ui/Sheet.tsx
components/ui/PageHeader.tsx
components/ui/EmptyState.tsx
components/ui/ErrorState.tsx
components/ui/ConfirmDialog.tsx
```

要求：

- 页面复用组件。
- 保持 Apple Light 风格。
- 不引入新 UI 框架。

---

### Task 6：新增 Settings 页面

新增：

```text
app/settings/page.tsx
```

要求：

- 展示数据统计。
- 支持导出 JSON。
- 支持导入 JSON。
- 支持重置 demo data。
- 显示 schemaVersion。
- 显示最近导出时间。

---

### Task 7：新增 Archived 视图

推荐：

```text
app/settings/archived/page.tsx
```

或先作为 Settings 页面区块。

要求：

- 展示 archived memories。
- 支持恢复。
- 支持进入详情。

---

### Task 8：补齐 Empty/Error 状态

修改所有主要页面：

```text
app/page.tsx
app/memory/page.tsx
app/memory/[itemId]/page.tsx
app/spaces/page.tsx
app/spaces/[spaceId]/page.tsx
app/review/page.tsx
app/tasks/page.tsx
app/cards/page.tsx
```

要求：

- 空数据时不白屏。
- 找不到数据时显示 ErrorState。
- 中文文案正常。

---

### Task 9：导航增加 Settings

修改 AppShell / Sidebar / Mobile tabs：

```text
Today
Capture
Review
Spaces
Memory
Tasks
Cards
Settings
```

要求：

- Settings 可访问。
- 移动端横向滚动不挤压。
- Active 状态保持 Apple Light。

---

## 14. 验收标准

### 14.1 产品验收

- 用户可以导出完整 JSON 备份。
- 用户可以导入 JSON 备份。
- 用户可以重置 demo 数据。
- 用户可以查看当前数据统计。
- 用户可以查看 archived memories。
- 用户可以恢复 archived memory。
- 所有页面都有空状态。
- 详情页找不到数据时不白屏。

### 14.2 技术验收

- `npm run lint` 通过。
- 所有核心类型集中在 `lib/types`。
- 所有 localStorage 访问通过 `storageClient`。
- demo seed 不再散落在页面中。
- store 按领域拆分。
- 数据结构包含 schemaVersion。
- import 非法 JSON 不会导致应用崩溃。
- reset demo data 后应用可继续使用。
- 刷新页面后数据仍然存在。

### 14.3 视觉验收

- 延续 Apple Light 风格。
- Settings 页面不像后台管理台。
- 导入/导出/重置操作有明确分组。
- 危险操作有确认弹窗。
- 页面留白充足。
- 中文不乱码。
- 移动宽度可阅读。

---

## 15. Definition of Done

本阶段完成后，用户可以：

1. 打开 Settings。
2. 查看当前 MemoryBox 数据统计。
3. 导出完整 JSON 备份。
4. 导入 JSON 备份并恢复数据。
5. 重置 demo 数据。
6. 查看 archived memories。
7. 恢复 archived memory。
8. 在任意空页面看到统一 EmptyState。
9. 在 item/space/task/card 不存在时看到统一 ErrorState。
10. 后续继续开发时，store 和类型结构清晰，不需要在页面里到处找数据定义。

完成 Stage 4.5 后，再进入 Stage 5：

```text
Stage 5：真实保存体验升级 + 多行链接导入 + URL metadata mock
```
