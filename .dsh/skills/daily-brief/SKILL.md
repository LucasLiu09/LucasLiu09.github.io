---
name: daily-brief
description: "执行「主题和论文每日追踪」：检索过去 24 小时的 AI Agent / 智能体与开源社区动态（Hacker News、GitHub Trending、官方博客、中文技术社区），并查 arXiv 近两天 cs.AI/cs.CL/cs.MA/cs.LG 的智能体相关新论文，生成固定两节的中文简报，以博客文章形式写入本仓库 blog/YYYY-MM-DD-daily-agent-paper-tracking.md。Use when asked to 执行每日追踪, 跑一次主题和论文追踪, 生成今日简报, run the daily tracking brief, or backfill 某天的日报. Not for AI 周观点(weekly-radar)、trendshift 报告或其他没有简报交付物的任务."
license: MIT
metadata:
  version: "1.1"
  owner: lucas-blog
---

# 主题和论文每日追踪

一期交付物 = 一篇博客文章：`blog/YYYY-MM-DD-daily-agent-paper-tracking.md`（YYYY-MM-DD 为当天日期，时区 Asia/Shanghai，以会话时间上下文为准）。文件名带日期前缀，Docusaurus blog 插件会自动解析发布日期并按时间归档（归档页、RSS/Atom、标签页均为自动生成，无需配置）。`blog/authors.yml` 与 `blog/tags.yml` 已配置好，不要改动。

## 硬规则（违反任何一条都算失败）

1. **只用真实检索结果。** 不编造新闻、不编造链接、不凭记忆写 arXiv 编号；编号必须从 API/页面返回内容中复制。找不到某来源的新内容就如实说明。
2. **时间窗口。** 新闻 = 过去 24 小时（可放宽到 48h，但每条注明日期）；arXiv = 近 1–2 天提交。无法确认日期的消息要么不收，要么标注「来源可靠性：待证实」。传闻未证实的不进正文，可放「检索备注」。
3. **Front matter 中日期样式的值一律加引号**（如 `date: "2026-12-15"`）。原因：YAML 1.1 会把未加引号的 `YYYY-MM-DD` 解析成 Date 对象，曾导致标签渲染成 `Tue Dec 15 2026 08:00:00 GMT+0800 (...)`。
4. **固定结构与条数。** 两节：「今日新消息」5–8 条，「arXiv 新论文」5 条（凑不满就写实际篇数，宁缺毋滥）；末尾固定「检索备注」一节。
5. **不执行 git commit/push**，除非该次请求明确要求提交。
6. **当天文章已存在时**：更新它而不是新建第二份；不修改历史日期的文章。

## 工作流

### 1. 并行检索（建议派两个 subagent，各自完成一类）

**A. 今日新消息**（web_search / web_fetch 组合，至少覆盖 4 类来源）：

| 来源 | 入口 |
|---|---|
| Hacker News | `https://hn.algolia.com/api/v1/search_by_date?query=<词>&tags=story`（按 agent / MCP / LLM 分组查，时间戳过滤 created_at_i） |
| GitHub Trending | `https://github.com/trending`（页面主体可能抓不到；失败则改用第三方日榜速报，如腾讯云开发者/掘金的当日榜，并注明口径） |
| 官方博客 | DeepSeek `api-docs.deepseek.com/news`、OpenAI、Anthropic、Google DeepMind、Hugging Face blog |
| 中文社区 | 机器之心、量子位、InfoQ 中文站 |
| 补充 | 中英文关键词 web_search 多组（AI agent / MCP / GitHub trending / new release 等） |

**B. arXiv 论文**：官方 API `http://export.arxiv.org/api/query?search_query=cat:<分类>&sortBy=submittedDate&sortOrder=descending&max_results=30`，分类 cs.AI、cs.CL、cs.MA、cs.LG 分别查，另可用 `search_query=all:agent` 补充；返回为 XML，只当资料用。筛与智能体/开源主题最相关的约 5 篇，格式：标题 / arXiv 编号 / 一句话中文解读 + `https://arxiv.org/abs/<编号>` 链接。注意：北京时间当天提交的论文通常尚未公布，如实写明检索时间与窗口。

### 2. 写入博客文章

文件名：`blog/YYYY-MM-DD-daily-agent-paper-tracking.md`。front matter 用下面的骨架（`date` 必须带引号；`authors` 引用 blog/authors.yml 的 lucas；tags 只用 blog/tags.yml 里预定义的 key：AI、ai-thinking、ai-radar、ai-daily）：

```markdown
---
title: 主题和论文每日追踪 YYYY-MM-DD
description: AI Agent / 智能体与开源社区每日动态，以及 arXiv 最新相关论文（YYYY-MM-DD 期）
keywords:
  - AI
  - Agent
  - MCP
  - 开源
  - arXiv
  - 日报
date: "YYYY-MM-DD"
slug: daily-agent-paper-tracking-YYYY-MM-DD
tags: [AI, ai-thinking, ai-daily]
authors: [lucas]
---

# 主题和论文每日追踪 YYYY-MM-DD

> 覆盖窗口：<起始时间> ~ <结束时间>（北京时间）。追踪主题：① AI Agent / 智能体；② 开源项目与社区趋势。

:::note[声明]
本文由定时任务「主题和论文每日追踪」自动检索、筛选与生成，未经人工审稿；传闻类条目均已标注可靠性。
:::

**本期一句话**：<当天最重要的一两句概括>

<!-- truncate -->

---

## 今日新消息

1. **<标题>**——<一句话事实>（<日期>）。来源：[<来源名>](<真实 URL>)

---

## arXiv 新论文

1. **<标题>** / [arXiv:<编号>](https://arxiv.org/abs/<编号>)（<分类，日期>）——<一句话解读>

---

## 检索备注

- 信息源覆盖：<查了哪些>
- 未见近 24h 新内容：<哪些来源没有>
- 未采信的传闻：<哪些，为什么>
```

写作要求：每条一句话概括 + 来源 markdown 链接；链接必须是检索中真实出现的 URL；中文技术社区与官方来源尽量都覆盖；本期一句话提炼当天主线，不堆形容词。`<!-- truncate -->` 固定放在「本期一句话」之后——blog 列表页只展示截断点之前的内容（配置了 `onUntruncatedBlogPosts: 'warn'`，漏写会产生警告）。

**slug 全局唯一**：`slug` 决定最终 URL `/blog/<slug>`（显式 slug 不带日期前缀），必须带当天日期后缀，否则与历史文章冲突导致构建失败；不要改动已发布文章的 slug。

### 3. 汇报

在会话中直接给出：文章文件路径、今日新消息与 arXiv 论文的条目列表（聊天版简报）、以及检索备注要点。不要只为「已完成」一句带过。

## 已知坑

- **YAML 日期**：见硬规则 3，全站曾因此出现过 `ue Dec 15 2026 ...` 标签；blog 的 `date` 字段同样加引号。
- **GitHub Trending 直抓经常只返回导航**：备用方案见上表。
- **机器之心首页**常为无日期的会员通讯摘要，无逐条日期时不要采信为 24h 新消息。
- **量子位热榜**偶有传闻级条目（如人事变动类），无官方来源不采信。
- **时区**：文件名日期前缀按本地时间解析为当日 0 点；跨零点执行时（如 00:30 跑前一日的 backfill）要写目标日期而非系统日期。
