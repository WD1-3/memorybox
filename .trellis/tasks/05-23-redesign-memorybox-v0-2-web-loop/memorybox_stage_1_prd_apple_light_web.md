# MemoryBox 阶段 1 PRD：Apple Light Web 基础闭环

## 0. 阶段定位

**阶段名称：** Stage 1 — Apple Light Web Loop  
**目标版本：** MemoryBox Web V0.3.1  
**实现对象：** 当前 Next.js Web 原型  
**执行方式：** 交给 Codex 进行代码改造  
**本阶段关键词：** Apple Light、浅色、克制、Today 回访理由、Capture 轻保存、Review 明确决策、localStorage 本地数据闭环。

本阶段不追求完整产品，只完成一个可以继续迭代的 Web 小闭环：

```text
Capture 保存资料 -> Today 解释为什么回来 -> Review 做明确决策 -> 写入本地状态
```

---

## 1. 背景

当前 MemoryBox 的产品方向已经确定：

> 帮用户重新想起保存过的重要资料，而不是做另一个收藏夹。

用户希望 UI 更偏 Apple 产品风格：浅色、干净、克制、留白多、层级清楚、少装饰。因此本阶段要把之前偏创意工具/玻璃拟态的 UI 收敛成 Apple Light 风格。

本阶段只做 Web，不做真实 AI，不做真实后端，不做浏览器插件，不做移动端。

---

## 2. 本阶段目标

### 2.1 产品目标

让用户打开 Web 后能清楚理解：

1. 今天为什么要回来。
2. 有哪些记忆值得重新出现。
3. 每张 Review 卡片都需要做一个明确决定。
4. 保存资料时不需要复杂分类。
5. 所有交互在本地数据层中留下状态变化。

### 2.2 设计目标

把界面统一成 Apple Light 风格：

- 浅灰背景：`#F5F5F7`
- 主文本：`#1D1D1F`
- 次级文本：`#6E6E73`
- 弱文本：`#86868B`
- 主操作色：`#007AFF`
- 白色卡片
- 大圆角
- 轻阴影
- 少渐变
- 少深色大块
- 视觉层级通过留白、字号、分组和状态表达，而不是强装饰

---

## 3. 范围

### 3.1 本阶段做

| 模块 | 是否做 | 说明 |
|---|---|---|
| Apple Light 视觉基础 | 做 | 统一背景、卡片、按钮、字体、间距 |
| AppShell / Layout | 做 | 侧边栏 + 顶栏 + 响应式结构 |
| Today 页面 | 做 | 强调为什么今天回来，引导进入 Review |
| Capture 页面 | 做 | 轻量保存 + 可选保存原因 + 保存后 AI-like feedback |
| Review 页面 | 做 | 单卡沉浸流 + 进度 + 三个明确动作 |
| localStorage 数据层 | 做 | 支持 memory items、review actions、review later、add to space |
| Memory 页面 | 轻量做 | 只保留搜索入口和卡片墙，不做复杂筛选 |
| Spaces 页面 | 轻量做 | 展示 AI-suggested spaces 和基础统计 |
| Lint | 做 | `npm run lint` 必须通过 |

### 3.2 本阶段不做

- 真实后端
- 真实数据库
- 真实 AI API
- 浏览器插件真实实现
- 移动端真实实现
- 推送通知
- 登录注册
- PDF 解析
- OCR
- 复杂搜索算法
- 复杂 Space 详情页
- 任务系统
- 记忆卡片系统

---

## 4. 核心用户路径

### 路径 A：用户回来复习

```text
用户打开 Web
-> 进入 Today
-> 看到“今天有 3 条记忆值得重新出现”
-> 点击“开始 3 分钟复习”
-> 进入 Review
-> 对每张卡做一个决定
-> 完成本地状态更新
```

### 路径 B：用户保存新资料

```text
用户点击保存
-> 进入 Capture
-> 粘贴 URL 或文字
-> 可选填写“我为什么保存它”
-> 点击保存到 Memory
-> 页面展示 AI-like feedback
-> item 写入 localStorage
-> item 进入 Today / Memory 可见
```

### 路径 C：用户把资料加入 Space

```text
用户进入 Review
-> 系统展示推荐 Space
-> 用户点击“加入推荐 Space”
-> item.spaceId 更新
-> review action 记录为 added_to_space
-> item 不再作为未决卡片反复出现
```

---

## 5. 页面需求

## 5.1 AppShell / Layout

### 目标

建立统一的 Apple Light Web 外壳，后续所有页面复用。

### 桌面端结构

- 左侧 Sidebar
- 右侧主内容区
- 顶部页面标题与全局搜索
- 右上角通知按钮和保存按钮

### 移动/窄屏结构

- 隐藏左侧 Sidebar
- 顶部显示横向 pill tab 导航
- 内容单列展示

### Sidebar 导航

| 导航项 | 路径/状态 | 说明 |
|---|---|---|
| Today | `/` 或 tab today | 今日回访理由 |
| Capture | `/capture` 或 tab capture | 保存入口 |
| Review | `/review` 或 tab review | 每日复习 |
| Spaces | `/spaces` 或 tab spaces | 智能空间 |
| Memory | `/memory` 或 tab memory | 记忆墙 |

### 视觉要求

- Sidebar 背景：白色半透明或纯白
- Active 状态：浅蓝底 `#EAF3FF` + 蓝色文字 `#007AFF`
- 不使用大面积黑色
- 不使用强渐变背景

---

## 5.2 Today 页面

### 页面目标

Today 不是 dashboard，而是告诉用户：

> 为什么今天值得回来？

### 必须包含

1. Hero 区块
2. Why today 文案
3. 今日推荐 Review 卡片预览
4. “开始 3 分钟复习”主按钮
5. 最近记忆列表
6. AI Curator 今日建议
7. Smart Spaces 简略入口

### Hero 文案

主标题：

```text
今天有 3 条记忆值得重新出现。
```

副文案：

```text
它们和你最近反复保存的「AI 工作流」「复习机制」「三端统一」有关。今天只需要做一个决定：继续推进，还是让它安静归档。
```

### 主按钮

```text
开始 3 分钟复习
```

点击后进入 Review 页面。

### 验收标准

- 用户打开 Today 后，首屏必须看到“为什么今天回来”。
- 主 CTA 只能有一个，优先级最高。
- Today 不允许变成统计 dashboard。
- Today 的统计只作为辅助，不作为主视觉。

---

## 5.3 Capture 页面

### 页面目标

让用户轻量保存资料，不要求分类。

### 输入区

必须包含：

1. 主输入框：粘贴网址、文字或资料链接
2. 可选输入框：我为什么保存它？
3. 保存按钮：保存到 Memory

### 保存前原则

- 不要求选择类型
- 不要求选择 Space
- 不要求打标签
- 不弹复杂表单

### 保存后反馈

点击保存后，显示 AI-like feedback 区块：

```text
已保存，AI 正在整理

类型：网页
推荐空间：产品调研
复习时间：3 天后
```

### 本地数据行为

点击保存后创建一个新的 memory item：

```ts
type MemoryItem = {
  id: string
  type: 'link' | 'text' | 'pdf' | 'image' | 'voice'
  title: string
  source?: string
  rawInput: string
  reason?: string
  why: string
  summary: string
  tags: string[]
  recommendedSpaceId?: string
  spaceId?: string
  active: boolean
  nextReviewAt: string
  createdAt: string
  updatedAt: string
}
```

本阶段可以用假 AI 规则生成：

- 如果输入包含 `http`，type = `link`
- title 可用输入前 30 字或固定 demo title
- why 优先使用用户填写的 reason；没有 reason 时使用默认文案
- recommendedSpaceId 默认指向“产品调研”
- nextReviewAt 默认设置为 3 天后

### 验收标准

- 保存后不刷新页面。
- 保存后显示成功反馈。
- 新 item 出现在 Memory 页面。
- 新 item 可进入 Review 队列。
- 不允许保存空内容。

---

## 5.4 Review 页面

### 页面目标

Review 是本阶段核心体验。

每张 Review 卡片必须让用户完成一个明确决策。

### 页面结构

1. Review 顶部栏
2. 当前进度，例如 `1 / 3`
3. 进度条
4. 单张复习卡片
5. 保存原因
6. 一句话摘要
7. 推荐 Space
8. 三个决策按钮

### 三个决策按钮

| 按钮 | 行为 |
|---|---|
| 加入「推荐 Space」 | 将 item 加入推荐 space，记录 action |
| 3 天后再看 | 更新 nextReviewAt 为 3 天后，记录 action |
| 移出记忆流 | active = false，记录 action |

### Review Action 数据结构

```ts
type ReviewAction = {
  id: string
  itemId: string
  action: 'added_to_space' | 'review_later' | 'removed_from_flow'
  previousReviewAt?: string
  nextReviewAt?: string
  spaceId?: string
  createdAt: string
}
```

### Review 队列规则

本阶段使用本地规则：

```text
active = true
并且 nextReviewAt <= 今天
```

如果队列不足 3 条，可以用 demo items 补足。

### 完成状态

当用户完成 3 张卡后，显示完成状态：

```text
今天的 3 条记忆已经处理完成。
```

并提供按钮：

- 回到 Today
- 查看 Memory

### 验收标准

- Review 是单卡片流，不是列表。
- 每张卡必须有进度和明确决策。
- 点击任何决策后进入下一张。
- “3 天后再看”必须真的更新 nextReviewAt。
- “移出记忆流”必须让 item 不再进入 Review 队列。
- “加入 Space”必须更新 item.spaceId。

---

## 5.5 Memory 页面

### 页面目标

Memory 是轻量记忆墙，不是后台管理列表。

### 本阶段必须包含

1. 大搜索框
2. Memory card grid
3. 每张卡显示：标题、来源、why、tags、priority

### 搜索规则

本阶段使用前端本地筛选：

匹配字段：

- title
- why
- summary
- tags

### 验收标准

- 搜索框是页面第一视觉重点。
- 类型筛选不作为主交互。
- 卡片风格统一 Apple Light。
- 新保存的 item 可以在 Memory 里看到。

---

## 5.6 Spaces 页面

### 页面目标

Spaces 是 AI 建议的主题空间，不是手动文件夹。

### 本阶段必须包含

1. Smart Spaces 列表
2. 每个 Space 显示名称、说明、资料数量
3. Space Insight 卡片

### Space 数据结构

```ts
type SmartSpace = {
  id: string
  name: string
  desc: string
  itemIds: string[]
  insight: string
  createdBy: 'ai' | 'user'
  createdAt: string
}
```

### 验收标准

- 用户能看到 AI 建议主题感。
- 加入 Space 的 item 会让对应 Space count 增加。
- 页面文案不能像“文件夹管理”。

---

## 6. 本地数据层需求

### 6.1 文件建议

建议集中改造：

```text
app/lib/memoryStore.ts
```

### 6.2 Store 必须支持的函数

```ts
getMemoryItems(): MemoryItem[]
createMemoryItem(input: { rawInput: string; reason?: string }): MemoryItem
updateMemoryItem(itemId: string, patch: Partial<MemoryItem>): MemoryItem[]
getDueReviewItems(limit?: number): MemoryItem[]
addMemoryToSpace(itemId: string, spaceId: string): void
reviewLater(itemId: string, days?: number): void
removeFromActiveFlow(itemId: string): void
recordReviewAction(action: ReviewAction): void
getSmartSpaces(): SmartSpace[]
```

### 6.3 初始化规则

- 使用 lazy initialization，避免不必要的 effect 初始化。
- demo data 如果本地没有数据才写入。
- 不引入后端。
- 不引入真实 AI。
- 不破坏现有 routes。

---

## 7. UI 规范

### 7.1 色彩

```css
--app-bg: #F5F5F7;
--card-bg: #FFFFFF;
--text-primary: #1D1D1F;
--text-secondary: #6E6E73;
--text-tertiary: #86868B;
--border: #E5E5EA;
--blue: #007AFF;
--blue-soft: #EAF3FF;
```

### 7.2 字体

使用系统字体：

```css
font-family: -apple-system, BlinkMacSystemFont, "SF Pro Display", "SF Pro Text", Inter, system-ui, sans-serif;
```

### 7.3 卡片

- 背景：白色
- 圆角：24–30px
- 边框：`#E5E5EA`
- 阴影：轻，不要厚重
- 不使用强彩色渐变

### 7.4 按钮

主按钮：Apple 蓝。  
次按钮：白底 + 细边框。  
弱按钮：浅灰底。  
危险/移除按钮：本阶段不使用红色，保持克制，用“移出记忆流”文案降低破坏感。

---

## 8. Codex 实施任务拆解

### Task 1：建立 Apple Light UI 基础组件

实现或整理：

- `Button`
- `Card`
- `Badge`
- `AppShell`
- `Sidebar`
- `TopBar`

要求：

- 风格和 Memory Box Apple Light Prototype V0.3 一致。
- 不要引入新的 UI 框架。
- 可以继续使用 Tailwind CSS。

---

### Task 2：改造 local store

更新：

```text
app/lib/memoryStore.ts
```

新增或调整：

- MemoryItem
- SmartSpace
- ReviewAction
- getDueReviewItems
- createMemoryItem
- addMemoryToSpace
- reviewLater
- removeFromActiveFlow
- recordReviewAction

要求：

- localStorage 可用。
- demo data 可初始化。
- 不因为 SSR 报错访问 window。

---

### Task 3：改造 Today 页面

更新：

```text
app/page.tsx
```

要求：

- 首屏是 Why today。
- 有开始复习 CTA。
- 显示今日推荐复习卡。
- 显示最近记忆。
- 显示 AI Curator 今日建议。

---

### Task 4：改造 Capture 页面

更新：

```text
app/capture/page.tsx
```

要求：

- 输入内容。
- 可选保存原因。
- 保存后写入 localStorage。
- 显示 AI-like feedback。
- 保存后可以去 Memory 看到。

---

### Task 5：改造 Review 页面

更新：

```text
app/review/page.tsx
```

要求：

- 单卡片沉浸流。
- 进度条。
- 三个动作按钮。
- 三个动作都要更新 store。
- 队列完成后显示完成页。

---

### Task 6：轻量改造 Memory 与 Spaces

更新：

```text
app/memory/page.tsx
app/spaces/page.tsx
```

要求：

- Memory 搜索优先。
- Spaces 呈现 AI suggested themes。
- 不做复杂管理表格。

---

## 9. 验收标准

### 产品验收

- Today 能解释为什么用户今天回来。
- Capture 保存前足够轻，保存后有 AI-like feedback。
- Review 是单卡片流，每张卡必须做决策。
- Review later 会真正重排 nextReviewAt。
- Add to Space 会真正更新 item.spaceId 和 Space count。
- Remove from active flow 会让 item 不再进入 Review 队列。
- Memory 以搜索和卡片为主，不像后台管理列表。
- Spaces 看起来像 AI 主题空间，不像普通文件夹。

### 视觉验收

- 整体为 Apple Light 风格。
- 背景浅灰。
- 卡片白色。
- 主按钮蓝色。
- 不出现大面积深色模块。
- 不出现强渐变背景。
- 中文不乱码。
- 页面留白充足。

### 技术验收

- `npm run lint` 通过。
- 不引入真实后端。
- 不引入真实 AI。
- 不破坏现有 routes。
- 刷新页面后 localStorage 数据仍在。
- 不在 SSR 阶段直接访问 window/localStorage。

---

## 10. Definition of Done

本阶段完成后，用户可以：

1. 打开 Today，知道今天为什么回来。
2. 保存一条资料，并填写可选保存原因。
3. 在 Memory 看到刚保存的资料。
4. 进入 Review，对 3 条资料逐张做决策。
5. 把资料加入推荐 Space。
6. 把资料设置为 3 天后再看。
7. 把资料移出主动记忆流。
8. 刷新页面后，本地状态仍然存在。

完成这些后，再进入阶段 2：

```text
Stage 2：Space 详情页 + Memory 搜索体验增强 + Review 完成总结
```

