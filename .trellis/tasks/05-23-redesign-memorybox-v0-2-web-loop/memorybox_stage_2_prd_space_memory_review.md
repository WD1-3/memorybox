# MemoryBox 阶段 2 PRD：Space 详情页 + Memory 搜索增强 + Review 完成总结

## 0. 阶段定位

**阶段名称：** Stage 2 — Space / Memory / Review Completion  
**目标版本：** MemoryBox Web V0.3.2  
**前置条件：** Stage 1 Apple Light Web 基础闭环基本完成  
**实现对象：** 当前 Next.js Web 原型  
**执行方式：** 交给 Codex 继续代工  
**本阶段关键词：** Review 后转化、Space 详情、搜索找回、完成反馈、Apple Light 延续。

Stage 1 已经完成了最小闭环：

```text
Capture 保存资料 -> Today 解释为什么回来 -> Review 做明确决策 -> 本地状态写入
```

Stage 2 要解决的问题是：

```text
用户做完 Review 之后，资料去了哪里？
用户如何在 Memory 里重新找回？
用户如何看到自己今天完成了什么？
```

本阶段继续只做 Web，不做真实后端、不做真实 AI、不做移动端、不做浏览器插件真实实现。

---

## 1. 本阶段目标

### 1.1 产品目标

补齐 Review 后的转化体验，让用户完成复习后能看到明确成果：

1. 资料加入 Space 后，可以进入 Space 详情页查看。
2. Space 不再只是列表，而是 AI 策展的主题页。
3. Memory 页面不只是卡片墙，而是可以通过搜索找回资料。
4. Review 完成后有总结页，让用户知道今天处理了什么。
5. 本地 store 可以支持 Space 详情、搜索和 Review Session 统计。

### 1.2 设计目标

延续 Stage 1 的 Apple Light 风格：

- 浅灰背景
- 白色卡片
- Apple 蓝主按钮
- 大圆角
- 轻阴影
- 高留白
- 清晰分组
- 不使用大面积深色
- 不使用强渐变

### 1.3 技术目标

继续使用当前 App Router 和 localStorage，不引入真实后端。

本阶段重点增强：

- 本地搜索
- Space 详情数据派生
- Review session summary
- 页面之间的数据连贯性

---

## 2. 本阶段范围

### 2.1 本阶段做

| 模块 | 是否做 | 说明 |
|---|---|---|
| Space 详情页 | 做 | 展示某个 Space 下的资料、AI insight、推荐动作 |
| Spaces 列表增强 | 做 | Space 卡片可点击进入详情 |
| Memory 搜索增强 | 做 | 支持关键词搜索、空状态、匹配原因展示 |
| Review 完成总结页 | 做 | 展示本轮处理结果：加入 Space、稍后、移出 |
| Review session 统计 | 做 | 本地记录本次 review actions |
| Store helper 增强 | 做 | 支持 getSpaceById、getItemsBySpace、searchMemories 等 |
| Apple Light 体验修正 | 做 | 继续统一视觉 |

### 2.2 本阶段不做

- 真实 AI 搜索
- 向量搜索
- 真实后端
- 登录注册
- Space 手动复杂编辑
- 拖拽排序
- 多级文件夹
- 任务系统
- 记忆卡片系统
- 浏览器插件
- 移动端

---

## 3. 核心用户路径

### 路径 A：Review 后查看完成总结

```text
用户进入 Review
-> 处理 3 张卡片
-> 系统显示完成总结
-> 用户看到：几条加入 Space、几条稍后、几条移出记忆流
-> 用户可以进入对应 Space 或返回 Today
```

### 路径 B：从 Space 查看已沉淀资料

```text
用户在 Review 中点击“加入产品调研”
-> 资料写入对应 Space
-> 用户进入 Spaces
-> 点击产品调研
-> 看到该 Space 的资料、洞察和下一步建议
```

### 路径 C：用 Memory 搜索找回资料

```text
用户进入 Memory
-> 在搜索框输入“AI 工作流”或“复习机制”
-> 系统本地匹配 title / why / summary / tags / space
-> 返回结果并展示匹配原因
-> 用户打开资料或加入 Space
```

---

## 4. 页面需求

## 4.1 Review 完成总结页

### 页面目标

让用户完成复习后有明确成就感，并知道资料被处理到了哪里。

### 触发条件

当本轮 Review 已处理 3 张卡片，或本地 due review queue 为空时展示。

### 页面结构

1. 完成标题
2. 简短反馈文案
3. 本轮处理统计
4. 本轮处理的资料列表
5. 后续动作按钮

### 标题文案

```text
今天的 3 条记忆已经处理完成。
```

### 副文案

```text
这些资料没有继续沉没。它们已经被加入空间、安排稍后复习，或从主动记忆流中移除。
```

### 统计卡片

| 指标 | 含义 |
|---|---|
| 加入 Space | action = added_to_space |
| 稍后复习 | action = review_later |
| 移出记忆流 | action = removed_from_flow |

### 后续按钮

| 按钮 | 行为 |
|---|---|
| 查看 Spaces | 跳转到 Spaces 页面 |
| 回到 Today | 跳转到 Today 页面 |
| 查看 Memory | 跳转到 Memory 页面 |

### 验收标准

- Review 结束后不直接跳回 Today。
- 必须显示完成总结。
- 必须显示本轮 action 统计。
- 点击按钮能跳转到对应页面。

---

## 4.2 Spaces 列表增强

### 页面目标

让 Space 看起来是 AI 策展主题，而不是普通文件夹。

### 页面结构

1. 标题区
2. Space 列表
3. 每个 Space 卡片展示：名称、说明、资料数量、AI 推荐理由
4. Space Insight 总览卡

### Space 卡片字段

```ts
type SmartSpace = {
  id: string
  name: string
  desc: string
  itemIds: string[]
  insight: string
  reason?: string
  createdBy: 'ai' | 'user'
  createdAt: string
}
```

### Space 卡片文案示例

```text
产品调研
18 条记忆
AI 建议：你最近反复保存 AI 工作流、复习机制和三端统一相关资料。
```

### 交互规则

- 点击 Space 卡片进入 Space 详情页。
- Space count 必须基于 `itemIds` 或 item.spaceId 动态计算。
- 如果没有 item，显示空状态。

---

## 4.3 Space 详情页

### 页面目标

展示某个主题空间下的所有资料，并提供 AI-like insight 和下一步建议。

### 路由建议

```text
/spaces/[spaceId]
```

如果当前项目暂时不想新增动态路由，也可以先用 query/state 方式实现，但推荐使用 App Router 动态段。

### 页面结构

1. 返回 Spaces 按钮
2. Space 标题和说明
3. Space 统计
4. AI Insight 卡片
5. 该 Space 下的 Memory Items
6. 推荐下一步

### Space 统计

| 指标 | 来源 |
|---|---|
| 资料数 | items filtered by spaceId |
| 最近加入 | item.updatedAt / action.createdAt |
| 待复习 | active = true 且 nextReviewAt <= today |

### AI Insight 示例

```text
这个空间的资料共同指向一个方向：MemoryBox 不应该继续扩展成复杂知识库，而应该把 Review Loop 做成核心体验。
```

### 推荐下一步

本阶段使用 demo 规则：

- 如果 Space 资料数 >= 3：显示“生成 Space Summary”
- 如果有 due items：显示“复习这个 Space”
- 如果资料数为 0：显示“从 Memory 添加资料”

### 空状态文案

```text
这个空间还没有资料。
当你在 Review 中选择“加入推荐 Space”后，资料会出现在这里。
```

### 验收标准

- 点击 Space 能进入详情页。
- Space 详情能展示对应资料。
- Review 中加入 Space 的资料能出现在这里。
- 空状态文案清楚。
- 页面继续保持 Apple Light 风格。

---

## 4.4 Memory 搜索增强

### 页面目标

Memory 是找回资料的地方，搜索应成为主交互。

### 页面结构

1. 大搜索框
2. 搜索建议 chips
3. 搜索结果摘要
4. Memory card grid
5. 空状态

### 搜索匹配字段

本阶段使用本地字符串匹配：

- title
- why
- summary
- tags
- space name
- source

### 搜索结果卡片需要展示

1. 标题
2. 来源
3. 保存原因 why
4. 匹配原因
5. tags
6. 推荐动作

### 匹配原因规则

本阶段不用真实 AI，使用简单规则生成：

```text
如果 query 命中 title：匹配原因 = “标题中包含「xxx」”
如果 query 命中 why：匹配原因 = “保存原因中提到了「xxx」”
如果 query 命中 summary：匹配原因 = “摘要中提到了「xxx」”
如果 query 命中 tags：匹配原因 = “标签匹配「xxx」”
如果 query 命中 space：匹配原因 = “属于「xxx」空间”
```

### 搜索建议 chips

默认展示：

```text
AI 工作流
复习机制
三端统一
产品调研
写作素材
```

点击 chip 后直接填入搜索并触发筛选。

### 空状态

如果没有资料：

```text
还没有记忆。先保存一个链接或想法。
```

如果有资料但无搜索结果：

```text
没有找到相关记忆。试试换一个更模糊的说法，例如“AI 产品”或“复习”。
```

### 验收标准

- 搜索框是 Memory 页第一视觉重点。
- 搜索结果会随输入变化。
- 每条结果显示匹配原因。
- 搜索不到时有清楚空状态。
- 新保存的 item 可以被搜索到。

---

## 5. 本地数据层增强

### 5.1 需要新增或确认的函数

```ts
getSmartSpaces(): SmartSpace[]
getSpaceById(spaceId: string): SmartSpace | undefined
getItemsBySpace(spaceId: string): MemoryItem[]
searchMemories(query: string): SearchResult[]
getRecentReviewActions(limit?: number): ReviewAction[]
getReviewSummary(actions: ReviewAction[]): ReviewSummary
```

### 5.2 SearchResult 类型

```ts
type SearchResult = {
  item: MemoryItem
  matchReason: string
  matchedField: 'title' | 'why' | 'summary' | 'tags' | 'space' | 'source'
}
```

### 5.3 ReviewSummary 类型

```ts
type ReviewSummary = {
  total: number
  addedToSpace: number
  reviewLater: number
  removedFromFlow: number
  actions: ReviewAction[]
}
```

### 5.4 注意事项

- 不要在 SSR 阶段直接访问 `window` 或 `localStorage`。
- 保持 lazy initialization。
- 不破坏 Stage 1 已有行为。
- localStorage 数据结构升级时需要兼容旧 demo data。

---

## 6. Codex 实施任务拆解

### Task 1：Review 完成总结页

修改：

```text
app/review/page.tsx
```

要求：

- Review 完成后展示 summary view。
- 显示本轮 actions 统计。
- 提供跳转按钮。
- 保持 Apple Light 风格。

---

### Task 2：增强 memoryStore

修改：

```text
app/lib/memoryStore.ts
```

新增：

- getSpaceById
- getItemsBySpace
- searchMemories
- getRecentReviewActions
- getReviewSummary

要求：

- TypeScript 类型清晰。
- 不破坏现有函数。
- lint 通过。

---

### Task 3：Spaces 列表可进入详情

修改：

```text
app/spaces/page.tsx
```

要求：

- Space 卡片可点击。
- count 动态计算。
- 卡片显示 AI 推荐理由。

---

### Task 4：新增 Space 详情页

新增：

```text
app/spaces/[spaceId]/page.tsx
```

要求：

- 能读取 spaceId。
- 展示 Space 基本信息。
- 展示该 Space 下的 Memory Items。
- 展示 AI-like insight。
- 有空状态。
- 有返回按钮。

---

### Task 5：Memory 搜索增强

修改：

```text
app/memory/page.tsx
```

要求：

- 大搜索框。
- 搜索建议 chips。
- 搜索结果显示 matchReason。
- 空状态。
- 本地搜索 title / why / summary / tags / space / source。

---

## 7. 验收标准

### 产品验收

- Review 完成后有总结页。
- 总结页能看到本轮处理结果。
- 加入 Space 的资料能在 Space 详情页看到。
- Space 详情页有 AI-like insight。
- Memory 可以搜索资料。
- 搜索结果显示匹配原因。
- 搜索无结果时有空状态。

### 视觉验收

- 延续 Apple Light 风格。
- 不出现大面积黑色模块。
- 不出现强渐变。
- 白色卡片、浅灰背景、蓝色主按钮保持一致。
- 页面不拥挤。
- 中文不乱码。

### 技术验收

- `npm run lint` 通过。
- 不引入真实后端。
- 不引入真实 AI。
- 不破坏现有 routes。
- localStorage 数据刷新后仍存在。
- Space 动态路由可正常访问。
- 搜索不报错。

---

## 8. Definition of Done

本阶段完成后，用户可以：

1. 完成一轮 Review。
2. 在 Review 完成页看到本轮处理总结。
3. 把资料加入推荐 Space。
4. 进入 Space 详情页看到该资料。
5. 在 Memory 页面搜索资料。
6. 看到每条搜索结果为什么匹配。
7. 搜索不到时看到明确空状态。

完成 Stage 2 后，再进入 Stage 3：

```text
Stage 3：资料详情页 + 单条 Memory 操作 + 手动加入 Space / 重新安排复习
```

