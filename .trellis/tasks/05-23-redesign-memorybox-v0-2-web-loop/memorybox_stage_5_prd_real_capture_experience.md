# MemoryBox 阶段 5 PRD：真实保存体验升级 + 多行链接导入 + URL Metadata Mock

## 0. 阶段定位

**阶段名称：** Stage 5 — Real Capture Experience  
**目标版本：** MemoryBox Web V0.3.6  
**前置条件：** Stage 4.5 维护性重整与数据基座基本完成  
**实现对象：** 当前 Next.js Web 原型  
**执行方式：** 交给 Codex 继续代工  
**本阶段关键词：** 真实保存、微信传输助手导入、多行链接、URL 解析、保存原因、Capture Drawer、最近保存、Apple Light。

前面阶段已经完成：

```text
Stage 1：Capture -> Today -> Review 最小闭环
Stage 2：Review 完成总结 + Space 详情 + Memory 搜索
Stage 3：Memory 详情页 + 单条资料操作
Stage 4：Tasks + Cards + Review 后续行动
Stage 4.5：维护性重整 + 导入导出 + 防屎山基座
```

Stage 5 的目标是让 MemoryBox 开始真正服务你的个人使用场景：

```text
把你原本发给微信传输助手的链接、文字、资料片段，快速导入 MemoryBox。
```

本阶段继续只做 Web，不接真实后端、不接真实 AI、不做浏览器插件真实实现、不做移动端原生 App。

---

## 1. 为什么这个阶段要做 Capture 升级

目前 Capture 已经能保存单条资料，但还不够接近你的真实习惯。

你的真实场景是：

1. 看到链接、文章、资料，先发到微信传输助手。
2. 过段时间忘记。
3. 想整理时，可能一次复制很多条链接和文字。
4. 希望 MemoryBox 能快速识别、拆分、保存、安排复习。

所以 Stage 5 不做“更复杂的资料管理”，而是重点解决：

```text
如何让你把一批混乱的复制内容，轻松变成一组可复习、可搜索、可处理的 Memory。
```

---

## 2. 本阶段目标

### 2.1 产品目标

让用户可以更快、更真实地保存资料：

1. 支持单条 URL 保存。
2. 支持多行文本 / 多个 URL 批量导入。
3. 支持从微信传输助手复制内容后粘贴导入。
4. 自动识别 URL、普通文本、可能的标题。
5. 生成 URL metadata mock。
6. 保存前允许用户轻量补充“为什么保存”。
7. 保存后能在 Today / Memory / Review 中看到。
8. 最近保存内容能在 Today 和 Capture 页面出现。

### 2.2 技术目标

继续保持小步可控：

- 不接真实网页抓取。
- 不接真实 AI。
- 不接插件。
- 使用本地规则解析 URL 和文本。
- 继续写入已有 Memory store。
- 不破坏 Stage 4.5 的导入导出和数据结构。

### 2.3 设计目标

延续 Apple Light 风格：

- Capture 页面更像一个轻量输入中心。
- 多行导入不要像后台批处理工具。
- 保存结果要清楚、安静、有反馈。
- 错误状态要温和。
- 不使用复杂表格。

---

## 3. 本阶段范围

### 3.1 本阶段做

| 模块 | 是否做 | 说明 |
|---|---|---|
| Capture 页面升级 | 做 | 更适合真实保存 |
| Quick Capture Drawer | 做 | 全局快速保存入口 |
| 多行粘贴解析 | 做 | 自动拆分 URL / 文本 |
| 微信传输助手内容导入 | 做 | 针对复制出来的混合文本做解析 |
| URL metadata mock | 做 | 本地规则生成标题、domain、source |
| 保存原因优化 | 做 | 每条资料可共享一个 reason，也可逐条编辑 |
| 保存预览列表 | 做 | 保存前展示即将创建的 Memory |
| 批量保存 | 做 | 一次创建多条 Memory |
| 最近保存 | 做 | Capture 和 Today 显示最近保存 |
| Duplicate 检测 | 轻量做 | 已存在 URL 提示可能重复 |
| Store 函数增强 | 做 | parse / createMany / recent |
| Empty/Error 状态 | 做 | 解析为空、非法 URL、重复内容等 |

### 3.2 本阶段不做

- 真实网页正文抓取
- 真实 Open Graph 抓取
- 真实 AI 摘要
- 浏览器插件
- 移动端 Share Extension
- 剪贴板自动读取
- OCR
- PDF 解析
- 图片上传
- 后端保存
- 云同步
- 复杂去重算法

---

## 4. 核心用户路径

### 路径 A：保存一条 URL

```text
用户打开 Capture
-> 粘贴一条 URL
-> 系统识别为 link
-> 生成 metadata mock
-> 用户可选填写保存原因
-> 点击保存
-> 创建 Memory
-> 出现在最近保存 / Memory / Review
```

### 路径 B：导入微信传输助手复制内容

```text
用户从微信传输助手复制一段混合内容
-> 粘贴到 Capture 大输入框
-> 系统自动拆分出多个 URL 和文本片段
-> 展示预览列表
-> 用户填写统一保存原因
-> 点击批量保存
-> 创建多条 Memory
```

### 路径 C：批量粘贴多行链接

```text
用户复制多行链接
-> 粘贴到 Capture
-> 系统按行解析
-> 每个 URL 生成一条 Memory Draft
-> 用户确认
-> 批量保存
```

### 路径 D：全局快速保存

```text
用户点击顶部 Save
-> 打开 Quick Capture Drawer
-> 粘贴内容
-> 快速保存
-> 关闭 Drawer
-> Today 最近保存更新
```

---

## 5. 信息架构调整

### 5.1 Capture 页面定位

Capture 从“简单表单”升级为：

```text
个人资料收件入口
```

它包括：

1. 大输入框
2. 粘贴解析
3. Draft 预览
4. 保存原因
5. 批量保存
6. 最近保存

### 5.2 全局 Save 按钮

当前顶栏 Save 按钮不再只跳转 Capture，也可以打开 Quick Capture Drawer。

推荐规则：

- 桌面端：点击 Save 打开 Drawer。
- Capture 页面内：仍显示完整 Capture 页面。
- 如果实现成本高，Stage 5 可以先让 Save 跳转 Capture，Drawer 作为 P1。

---

## 6. 页面需求

## 6.1 Capture 页面升级

### 页面目标

让用户快速把真实资料放进 MemoryBox。

### 页面结构

1. PageHeader
2. 大输入框
3. 保存原因输入
4. Parse / Preview 区块
5. Draft 预览列表
6. 批量保存按钮
7. 最近保存区块
8. 解析错误 / 空状态

### 主标题

```text
把资料先丢进来。
```

### 副文案

```text
粘贴一条链接、一段文字，或者从微信传输助手复制出来的一整段内容。MemoryBox 会先帮你拆分和整理。
```

### 大输入框 placeholder

```text
粘贴链接、文字，或从微信传输助手复制出来的一段内容...
```

### 保存原因输入 placeholder

```text
可选：我为什么要保存这些资料？
```

### 主按钮

未解析时：

```text
解析内容
```

解析后：

```text
保存到 Memory
```

### 验收标准

- 用户可以粘贴一条 URL。
- 用户可以粘贴多行 URL。
- 用户可以粘贴 URL + 普通文字混合内容。
- 解析后展示 draft 预览。
- 空输入不能保存。
- 保存成功后清空输入或显示保存成功状态。
- 保存成功后最近保存更新。

---

## 6.2 Draft 预览列表

### 页面目标

保存前让用户确认系统识别出了什么。

### Draft 类型

```ts
type CaptureDraft = {
  id: string
  kind: 'url' | 'text'
  raw: string
  title: string
  source?: string
  domain?: string
  reason?: string
  tags: string[]
  recommendedSpaceId?: string
  duplicateOf?: string
  selected: boolean
}
```

### 展示字段

| 字段 | 说明 |
|---|---|
| kind | URL / Text |
| title | 自动生成标题 |
| domain/source | URL 来源 |
| raw | 原始内容，最多展示 2 行 |
| tags | mock 标签 |
| duplicate | 可能重复提示 |
| selected | 是否保存 |

### 交互

- 可以取消某条 draft 的选中。
- 可以编辑 title。
- 可以编辑 reason。
- 可以删除 draft。
- 可以一键全选 / 取消全选。

### 验收标准

- 解析后至少展示 1 条 draft。
- draft 可以取消保存。
- draft title 可编辑。
- 已取消的 draft 不会创建 Memory。
- 重复 URL 有提示但不强制阻止。

---

## 6.3 URL Metadata Mock

### 页面目标

不做真实抓取，但给用户足够清晰的保存反馈。

### 解析规则

使用浏览器 `URL` 构造器进行基本解析。

输入：

```text
https://example.com/article?id=123
```

输出：

```ts
{
  kind: 'url',
  title: 'example.com 上的网页资料',
  domain: 'example.com',
  source: 'URL',
  tags: ['网页', '待整理'],
}
```

### 特殊域名 mock 规则

| 域名包含 | title 规则 | tags |
|---|---|---|
| github.com | GitHub 项目或代码资料 | GitHub / 技术 |
| youtube.com / youtu.be | YouTube 视频资料 | 视频 / 稍后看 |
| medium.com | Medium 文章资料 | 文章 / 阅读 |
| x.com / twitter.com | 社交媒体摘录 | 社交 / 观点 |
| docs / documentation | 技术文档资料 | 文档 / 技术 |
| figma.com | Figma 设计资料 | 设计 / UI |
| notion.so | Notion 页面资料 | 文档 / 笔记 |

### 验收标准

- 合法 URL 能解析 domain。
- 非法 URL 不作为 URL draft。
- URL draft 有 title、domain、tags。
- 不发起真实网络请求。
- 不因为 URL 解析失败导致页面崩溃。

---

## 6.4 微信传输助手内容解析

### 页面目标

支持用户从微信传输助手复制一整段混乱内容。

### 输入示例

```text
这个不错，之后看
https://example.com/ai-agent-design

这个可以写进 PRD
https://another.com/product-retention

还有这个观点：用户不是缺少收藏入口，而是缺少重新出现的机制
```

### 解析结果

应生成：

1. URL draft：`https://example.com/ai-agent-design`
2. URL draft：`https://another.com/product-retention`
3. Text draft：`这个不错，之后看`
4. Text draft：`这个可以写进 PRD`
5. Text draft：`还有这个观点：用户不是缺少收藏入口，而是缺少重新出现的机制`

### 解析策略

本阶段使用简单规则：

1. 按换行拆分。
2. 每一行 trim。
3. 空行忽略。
4. 包含 URL 的行提取 URL。
5. 非 URL 行如果长度 >= 6，作为 text draft。
6. 连续短文本可暂不合并，避免复杂化。
7. 未来再做智能合并。

### 验收标准

- 多行内容可以拆分。
- URL 和普通文本都能生成 draft。
- 空行不会生成 draft。
- 明显过短文本可以忽略。
- 解析结果可编辑和删除。

---

## 6.5 Quick Capture Drawer

### 页面目标

让用户在任何页面都能快速保存。

### 触发入口

- 顶栏 Save 按钮
- 未来可加快捷键 `Cmd/Ctrl + K`

### Drawer 内容

1. 小标题：Quick Capture
2. 输入框
3. 保存原因
4. 解析按钮
5. 简短 draft 预览
6. 保存按钮

### 行为

- Drawer 内逻辑复用 Capture parser。
- 保存成功后显示轻反馈。
- 保存后 Drawer 可自动关闭，也可留在当前页面。

### P0/P1 划分

P0：

- Save 按钮跳转 Capture 页面即可。

P1：

- 实现 Drawer。

如果 Codex 实现成本低，可以直接做 Drawer；如果改动大，则先保留跳转 Capture。

---

## 6.6 最近保存区块

### 页面目标

让用户确认资料已经进入 MemoryBox。

### 出现位置

- Capture 页面右侧或下方
- Today 页面辅助区块

### 展示字段

- title
- source/domain
- createdAt
- reason/why
- 查看详情按钮

### Store 函数

```ts
getRecentMemories(limit?: number): MemoryItem[]
```

### 验收标准

- 新保存的资料出现在最近保存。
- 最近保存按 createdAt 倒序。
- 点击可进入 Memory Detail。

---

## 7. Store 与数据结构增强

## 7.1 新增 CaptureDraft 类型

文件建议：

```text
lib/types/capture.ts
```

类型：

```ts
type CaptureDraft = {
  id: string
  kind: 'url' | 'text'
  raw: string
  title: string
  source?: string
  domain?: string
  reason?: string
  tags: string[]
  recommendedSpaceId?: string
  duplicateOf?: string
  selected: boolean
}
```

---

## 7.2 新增 parser

文件建议：

```text
lib/capture/parseCaptureInput.ts
```

函数：

```ts
parseCaptureInput(input: string, existingMemories: MemoryItem[]): CaptureDraft[]
```

职责：

- 拆分多行文本
- 提取 URL
- 识别普通文本
- 生成 metadata mock
- 检测重复 URL
- 返回 drafts

---

## 7.3 URL 工具函数

文件建议：

```text
lib/capture/urlUtils.ts
```

函数：

```ts
isLikelyUrl(value: string): boolean
extractUrls(value: string): string[]
normalizeUrl(value: string): string
getUrlDomain(value: string): string | undefined
createUrlMetadataMock(url: string): {
  title: string
  domain: string
  tags: string[]
}
```

注意：

- 可以使用 `new URL()` 解析 URL。
- 用户输入没有协议时，可以尝试补 `https://`。
- 解析失败则返回普通文本。

---

## 7.4 批量创建 Memory

在 `memoryStore` 中新增：

```ts
createMemoryItemsFromDrafts(drafts: CaptureDraft[], sharedReason?: string): MemoryItem[]
getRecentMemories(limit?: number): MemoryItem[]
```

### 创建规则

每个 selected draft 创建一个 MemoryItem。

字段映射：

| MemoryItem 字段 | 来源 |
|---|---|
| id | generateId |
| type | draft.kind = url -> link，否则 text |
| title | draft.title |
| source | draft.domain / source |
| rawInput | draft.raw |
| why | draft.reason || sharedReason || 默认文案 |
| summary | mock summary |
| tags | draft.tags |
| recommendedSpaceId | draft.recommendedSpaceId |
| spaceId | null |
| active | true |
| status | active |
| nextReviewAt | due 或 3d |
| createdAt | now |
| updatedAt | now |

---

## 8. 页面与组件建议

### 8.1 新增组件

```text
components/capture/CaptureInputPanel.tsx
components/capture/CaptureDraftList.tsx
components/capture/CaptureDraftCard.tsx
components/capture/RecentCaptures.tsx
components/capture/QuickCaptureDrawer.tsx
```

### 8.2 复用组件

继续复用 Stage 4.5 抽出的：

```text
components/ui/Button.tsx
components/ui/Card.tsx
components/ui/Badge.tsx
components/ui/Sheet.tsx
components/ui/EmptyState.tsx
components/ui/ErrorState.tsx
```

---

## 9. Empty / Error 状态

### 9.1 Capture 空状态

```text
还没有解析内容。
粘贴一条链接、一段文字，或从微信传输助手复制出来的一整段内容。
```

### 9.2 解析无结果

```text
没有识别出可保存的内容。
试试粘贴一条链接，或者输入 6 个字以上的文字。
```

### 9.3 全部取消选中

```text
当前没有选中任何内容。
至少选择一条 draft 后才能保存。
```

### 9.4 重复 URL 提示

```text
这条链接可能已经保存过。
```

重复 URL 不强制阻止保存，只做提醒。

---

## 10. 埋点 / 本地事件建议

虽然本阶段不接真实 analytics，但可以先定义事件名，方便后续接入。

| 事件 | 说明 |
|---|---|
| capture_input_parsed | 用户点击解析 |
| capture_draft_created | 生成 draft |
| capture_draft_removed | 删除 draft |
| capture_draft_unselected | 取消选中 draft |
| capture_batch_saved | 批量保存 |
| capture_duplicate_detected | 检测到重复 URL |
| recent_memory_opened | 从最近保存打开 Memory |

---

## 11. Codex 实施任务拆解

### Task 1：新增 Capture 类型与解析工具

新增：

```text
lib/types/capture.ts
lib/capture/parseCaptureInput.ts
lib/capture/urlUtils.ts
```

要求：

- 支持多行文本。
- 支持提取 URL。
- 支持 URL metadata mock。
- 支持重复 URL 检测。
- 不发起网络请求。
- TypeScript 类型清晰。

---

### Task 2：增强 memoryStore

修改：

```text
lib/store/memoryStore.ts
```

新增：

- createMemoryItemsFromDrafts
- getRecentMemories

要求：

- 批量创建 Memory。
- 保持 schemaVersion 数据兼容。
- 写入 localStorage。
- 不破坏已有 createMemoryItem。

---

### Task 3：重构 Capture 页面

修改：

```text
app/capture/page.tsx
```

要求：

- 大输入框。
- 保存原因输入。
- 解析按钮。
- Draft 预览列表。
- 批量保存按钮。
- 最近保存区块。
- 空状态 / 错误状态。
- Apple Light 风格。

---

### Task 4：新增 Capture 组件

新增：

```text
components/capture/CaptureInputPanel.tsx
components/capture/CaptureDraftList.tsx
components/capture/CaptureDraftCard.tsx
components/capture/RecentCaptures.tsx
```

要求：

- 页面不要堆太多逻辑。
- DraftCard 支持编辑 title / reason。
- DraftCard 支持 selected toggle。
- DraftCard 支持 remove。

---

### Task 5：Today 增加最近保存

修改：

```text
app/page.tsx
```

要求：

- Today 页面显示最近保存 3–5 条。
- 点击进入 Memory Detail。
- 不抢占 Review 主 CTA。

---

### Task 6：顶部 Save 行为调整

修改 AppShell / TopBar：

P0：

- Save 按钮跳转 `/capture`。

P1：

- Save 按钮打开 QuickCaptureDrawer。

如果实现 Drawer：

新增：

```text
components/capture/QuickCaptureDrawer.tsx
```

要求：

- 复用 parseCaptureInput。
- 保存后轻反馈。
- 可关闭。

---

## 12. 验收标准

### 12.1 产品验收

- 用户可以保存一条 URL。
- 用户可以粘贴多行 URL 并批量保存。
- 用户可以粘贴微信传输助手复制出来的混合内容。
- 解析结果会展示 draft 预览。
- draft 可以编辑标题。
- draft 可以取消选中。
- draft 可以删除。
- 重复 URL 有提示。
- 保存后 Memory 页面可看到。
- 保存后 Today / Capture 最近保存可看到。
- 保存后可进入 Memory Detail。

### 12.2 技术验收

- `npm run lint` 通过。
- 不引入真实后端。
- 不引入真实 AI。
- 不发起真实 URL 抓取请求。
- 使用 URL parser 时不会因为非法 URL 崩溃。
- localStorage 数据刷新后仍保留。
- 不破坏 Stage 4.5 的导入导出。
- 批量保存不会覆盖旧数据。
- 空输入不能创建 Memory。

### 12.3 视觉验收

- 延续 Apple Light 风格。
- Capture 页面不像后台批量导入工具。
- Draft 卡片清晰、轻量。
- 错误提示温和。
- 近期保存区块不喧宾夺主。
- 中文不乱码。
- 移动宽度可用。

---

## 13. Definition of Done

本阶段完成后，用户可以：

1. 打开 Capture。
2. 粘贴一条 URL。
3. 看到 URL 被解析为 draft。
4. 粘贴多行链接。
5. 看到多个 drafts。
6. 粘贴微信传输助手复制出来的混合内容。
7. 看到 URL 和文本被拆分。
8. 编辑 draft title。
9. 填写统一保存原因。
10. 批量保存。
11. 在 Memory 看到新资料。
12. 在 Today / Capture 看到最近保存。
13. 点击最近保存进入详情。
14. 重复 URL 有提示但不阻塞。

完成 Stage 5 后，再进入 Stage 6：

```text
Stage 6：个人数据安全增强 + schema migration 测试 + IndexedDB 迁移评估
```
