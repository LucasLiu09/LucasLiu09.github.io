---
name: daily-brief
description: "执行「主题和论文每日追踪」：检索过去 24 小时的 AI Agent / 智能体与开源社区动态（Hacker News、GitHub Trending、官方博客、中文技术社区），并查 arXiv 近两天 cs.AI/cs.CL/cs.MA/cs.LG 的智能体相关新论文，生成固定两节的中文简报，以博客文章形式写入本仓库 blog/YYYY-MM-DD-daily-agent-paper-tracking.md，随后本地构建验证（npm run build + docusaurus serve 访问检查），通过后仅提交该新文档并推送到 origin main。Use when asked to 执行每日追踪, 跑一次主题和论文追踪, 生成今日简报, run the daily tracking brief, or backfill 某天的日报. Not for AI 周观点(weekly-radar)、trendshift 报告或其他没有简报交付物的任务."
license: MIT
metadata:
  version: "1.3"
  owner: lucas-blog
---

# 主题和论文每日追踪

一期交付物 = 一篇博客文章：`blog/YYYY-MM-DD-daily-agent-paper-tracking.md`（YYYY-MM-DD 为当天日期，时区 Asia/Shanghai，以会话时间上下文为准），外加本地构建验证通过后的提交推送。文件名带日期前缀，Docusaurus blog 插件会自动解析发布日期并按时间归档（归档页、RSS/Atom、标签页均为自动生成，无需配置）。`blog/authors.yml` 与 `blog/tags.yml` 已配置好，不要改动。

## 硬规则（违反任何一条都算失败）

1. **只用真实检索结果。** 不编造新闻、不编造链接、不凭记忆写 arXiv 编号；编号必须从 API/页面返回内容中复制。找不到某来源的新内容就如实说明。
2. **时间窗口。** 新闻 = 过去 24 小时（可放宽到 48h，但每条注明日期）；arXiv = 近 1–2 天提交。无法确认日期的消息要么不收，要么标注「来源可靠性：待证实」。传闻未证实的不进正文，可放「检索备注」。
3. **Front matter 中日期样式的值一律加引号**（如 `date: "2026-12-15"`）。原因：YAML 1.1 会把未加引号的 `YYYY-MM-DD` 解析成 Date 对象，曾导致标签渲染成 `Tue Dec 15 2026 08:00:00 GMT+0800 (...)`。
4. **固定结构与条数。** 两节：「今日新消息」5–8 条，「arXiv 新论文」5 条（凑不满就写实际篇数，宁缺毋滥）；末尾固定「检索备注」一节。
5. **生成后本地构建验证，通过才提交推送。** 文档写好后必须 `npm run build` 构建成功，并起本地服务（`docusaurus serve`）确认新文章 URL 返回 200、正文含文章标题；构建失败或无法访问则不提交，并在汇报中说明失败原因。验证通过后只提交本次生成的新文档（与本轮无关的文件一律不加入暂存区），再推送到 origin main。若调用方指令明确要求不执行提交推送（如定时任务提示词中写有「不要执行 git commit 或 git push」），则以调用方指令为准：跳过提交并在汇报中说明；用户后续要求补执行时，直接按工作流第 3 步补提交推送即可。
6. **当天文章已存在时**：更新它而不是新建第二份；不修改历史日期的文章。

## 工作流

### 1. 并行检索（建议派两个 subagent，各自完成一类）

**A. 今日新消息**（web_search / web_fetch 组合，至少覆盖 4 类来源）：

| 来源 | 入口 |
|---|---|
| Hacker News | `https://hn.algolia.com/api/v1/search_by_date?query=<词>&tags=story`（按 agent / MCP / LLM 分组查，时间戳过滤 created_at_i） |
| GitHub Trending | 首选 Trendshift `https://trendshift.io/`：默认 Daily 榜（25 条，Trendshift 自己的 momentum 排序），可切换 `/weekly`、`/monthly`、`/yearly`，并用 `?language=TypeScript`、`Python`、`Rust`、`Go` 等按语言筛选——检索周期与语言条件由当时要追踪的主题自行决定。页面为前端渲染，`web_fetch` 只返回导航；用 Python `urllib` 取 HTML 后解析（见下文「GitHub 榜单（Trendshift）取数与口径」）。Trendshift 不可用或日期过期时，再退回 `https://github.com/trending`，仍失败则用腾讯云开发者/掘金当日榜并注明口径 |
| 官方博客 | DeepSeek `api-docs.deepseek.com/news`、OpenAI、Anthropic、Google DeepMind、Hugging Face blog |
| 中文社区 | 机器之心、量子位、InfoQ 中文站 |
| 补充 | 中英文关键词 web_search 多组（AI agent / MCP / GitHub trending / new release 等） |

**GitHub 榜单（Trendshift）取数与口径**：

- 页面与筛选：`https://trendshift.io/` 是 Daily 榜，`/weekly`、`/monthly`、`/yearly` 切换周期，`?language=<语言>` 按语言筛选（已在 TypeScript、Python 上验证）；榜单日期见每条数据的 `dateModified`/`date`（如 `2026-12-18T00:00:00Z`），写入正文前先核对是否为目标日期。
- 取数方式：`web_fetch` 取不到榜单（Next.js 前端渲染，只返回导航文字）；本机 PowerShell 直连可能 TLS 失败；用 Python `urllib` 取 HTML，例如（PowerShell 用 here-string `@' ... '@ | python -` 传入，bash 用 heredoc）：

  ```python
  import urllib.request, re, json
  url = 'https://trendshift.io/'          # 可换 /weekly 或加 ?language=Python
  html = urllib.request.urlopen(urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0', 'Accept': 'text/html'}), timeout=40).read().decode('utf-8', 'replace')
  d = json.loads(re.search(r'<script[^>]*type="application/ld\+json"[^>]*>(.*?)</script>', html, re.S).group(1))
  for it in d['itemListElement'][:15]:
      i = it['item']
      print(it['position'], i['name'], '|', i.get('programmingLanguage', ''), '|', i.get('dateModified', ''), '|', i['codeRepository'])
  ```

- JSON-LD 字段：`position`（名次）、`item.name`（owner/repo）、`item.description`、`item.programmingLanguage`、`item.codeRepository`、`item.dateModified`（榜单日期）、`item.keywords`（部分仓库有 AI agent 等标签）。需要 star 增量时，把 HTML 中的 `\"` 还原为 `"` 后按 `"rank":(\d+),"score":(\d+),"full_name":"([^"]+)".*?"repository_stars_gained":(\d+).*?"date":"([^"]+)"` 匹配，可得 `rank / score / full_name / stars_gained / date`（Trendshift 口径的增量，不是 GitHub 官方 24h 数据）。
- 口径：Trendshift Daily 是它自己的 trending 排序，不是 GitHub 官方 Trending 的排名；引用时写明「Trendshift 日榜」并注明星增为其口径。官方 API `https://api.trendshift.io`（OpenAPI 在 `/openapi.json`）需要 Signal 订阅令牌 `Authorization: Bearer ts_live_…`，无令牌返回 401——只有环境里存在 `TRENDSHIFT_API_TOKEN` 之类令牌时才用 `/v1/github-trending/{date}?language=all`（GitHub 官方排名镜像）或 `/v1/trending/daily/{date}`（Trendshift 评分榜），否则一律走上面的网页 JSON-LD 路径。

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

### 3. 本地构建验证与提交

1. **构建**：`npm run build`，必须输出 `[SUCCESS] Generated static files in "build"`。若出现 `onUntruncatedBlogPosts` 警告，说明本文漏写 `<!-- truncate -->`，先修文再继续。
2. **访问验证**：后台起 `./node_modules/.bin/docusaurus serve --port 3000`（或 `npm run serve`），轮询确认新文章返回 200 且正文含文章标题（`<title>` 标签会跨行，不要用它做 grep；用 H1 文本）：

   ```bash
   ./node_modules/.bin/docusaurus serve --port 3000 > serve.log 2>&1 &
   for i in $(seq 1 30); do
     code=$(curl -s -o /dev/null -w "%{http_code}" http://localhost:3000/blog/<slug>)
     [ "$code" = "200" ] && break; sleep 1
   done
   curl -s http://localhost:3000/blog/<slug> | grep -c '主题和论文每日追踪 <YYYY-MM-DD>'
   ```

   验证后停掉服务并确认端口释放（Windows 下用 `netstat -ano | grep :3000` 找 PID 再 `taskkill //F //PID <pid>`）。构建失败或 200 校验不通过时**不提交**，在汇报中说明失败原因。
3. **只提交本次新文档并推送**：先 `git status --porcelain` 核对，只 add 新文档，构建产物（build/、.docusaurus/ 等）与本轮无关的改动一律不提交：

   ```bash
   git status --porcelain
   git add blog/<YYYY-MM-DD>-daily-agent-paper-tracking.md
   git commit -m "docs: 新增 <YYYY-MM-DD> 智能体主题与 arXiv 论文每日追踪"
   git push origin main
   ```

### 4. 汇报

在会话中直接给出：文章文件路径、本地构建与访问验证结果（构建输出摘要 + HTTP 状态码）、提交与推送结果（commit hash、远程分支）、今日新消息与 arXiv 论文的条目列表（聊天版简报）、以及检索备注要点。不要只为「已完成」一句带过。

## 已知坑

- **YAML 日期**：见硬规则 3，全站曾因此出现过 `ue Dec 15 2026 ...` 标签；blog 的 `date` 字段同样加引号。
- **GitHub Trending 与 Trendshift 都是前端渲染**：`web_fetch` 直抓只返回导航/正文文字（看不到仓库榜单），容易误判为「抓不到」；改用 Python `urllib` 取 HTML 解析 JSON-LD 与内嵌数据（见「GitHub 榜单（Trendshift）取数与口径」），仍失败才退回腾讯云/掘金当日榜。
- **机器之心首页**常为无日期的会员通讯摘要，无逐条日期时不要采信为 24h 新消息。
- **量子位热榜**偶有传闻级条目（如人事变动类），无官方来源不采信。
- **时区**：文件名日期前缀按本地时间解析为当日 0 点；跨零点执行时（如 00:30 跑前一日的 backfill）要写目标日期而非系统日期。
- **构建验证**：`docusaurus serve` 默认端口 3000，被占用时换 `--port 3100` 之类端口并同步改验证 URL；serve 进程要确保清理，否则下次运行会端口冲突（Windows：`netstat -ano | grep :3000` → `taskkill //F //PID <pid>`）。Docusaurus 页面 `<title>` 跨行，验证正文用 H1 文本 grep 而非 title 标签。
- **Git 提交**：Windows 下 `LF will be replaced by CRLF` 警告无害；commit 信息沿用 `docs: 新增 <日期> 智能体主题与 arXiv 论文每日追踪` 格式；构建失败时保留新文档在工作区、不提交（用户可修复后手动处理）。
