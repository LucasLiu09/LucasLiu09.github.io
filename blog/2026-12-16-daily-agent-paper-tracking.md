---
title: 主题和论文每日追踪 2026-12-16
description: AI Agent / 智能体与开源社区每日动态，以及 arXiv 最新相关论文（2026-12-16 期）
keywords:
  - AI
  - Agent
  - MCP
  - 开源
  - arXiv
  - 日报
date: "2026-12-16"
slug: daily-agent-paper-tracking-2026-12-16
tags: [AI, ai-thinking, ai-daily]
authors: [lucas]
---

# 主题和论文每日追踪 2026-12-16

> 覆盖窗口：2026-12-15 08:50 ~ 2026-12-16 08:50（北京时间）。追踪主题：① AI Agent / 智能体；② 开源项目与社区趋势。

:::note[声明]
本文由定时任务「主题和论文每日追踪」自动检索、筛选与生成，未经人工审稿；传闻类条目均已标注可靠性。
:::

**本期一句话**：智能体的竞争正从「能力演示」转向「规模化工程」——GitHub Noodles 把规划与决策纳入仓库协作，Anthropic 披露内部同时运行约 4.3 万个智能体，NVIDIA 与 Sakana 分别补上决策模型和开源 harness；与此同时，AI-Hulud 把 agent 配置文件变成了新的供应链攻击面。

<!-- truncate -->

---

## 今日新消息

1. **GitHub 开放 Noodles 技术预览**——这是一个面向人类与编码智能体共同工作的「活工作区」，把决策记录、可点击 HTML 原型、共享 Markdown 页面、检查清单与白板放在仓库旁边，并为本地编码代理提供含 MCP server、工具和 skills 的插件，让 agent 读取工作区、接任务并回写进度（12-15，邀请制预览）。来源：[GitHub Changelog](https://blog.github.com/changelog/2026-12-15-github-noodles-in-technical-preview/)

2. **Anthropic 披露内部智能体规模：约 4.3 万个同时运行，员工约 5,300 人**——Anthropic Institute 报告称截至 2026 年 10 月，其最常用内部智能体平台同时运行约 43,000 个 agent，约四分之三在 10 个以上智能体的团队中工作；耗时一周以上的工作占 agent 产出从 3 月的 4% 升至约 70%（12-15）。来源：[Anthropic Institute](https://www.anthropic.com/institute/scaling-agents)

3. **NVIDIA 发布开放 8B 决策模型 Nemotron 3.5 Decision**——该模型不生成文本，而是对「状态 + 问题 + 选项」直接返回各选项概率，官方称在 RTX PRO 6000 上单次决策中位延迟约 18ms，可用于工具调用安全检查、模型路由、检索重排等场景，模型已在 Hugging Face 提供 NVFP4/BF16 权重（12-15）。来源：[NVIDIA Technical Blog](https://developer.nvidia.com/blog/nvidia-nemotron-3-5-decision-brings-fast-accurate-decisions-to-ai-agents/)、[Hugging Face 权重](https://huggingface.co/nvidia/NVIDIA-Nemotron-3.5-Decision-8B-NVFP4)

4. **Sakana AI 开源编码智能体 Sakana Code 并发布 Fugu Max v2**——核心引擎与 CLI 以 Apache 2.0 开源，支持 macOS/Linux，默认搭配新的编排模型 Fugu Max v2；厂商自测称二者组合在 5 项编码/agent 基准上平均解决率 75.4%（xhigh，约 $0.57/任务），但该结果来自 Sakana 自家评测（12-15）。来源：[Sakana AI](https://sakana.ai/sakana-code-release/)

5. **Harbor / Terminal-Bench 团队成立 Manifest，获 6,000 万美元种子轮**——本轮由 a16z 与 Laude Ventures 共同领投，Amplify Partners、Atomus Ventures 等参与；同时正式开放 Harbor Hub，用于管理 RL 环境、rollout 与评测结果，核心主张是「评测驱动开发」（12-15）。来源：[a16z](https://www.a16z.news/p/investing-in-manifest)、[Manifest 公告](https://x.com/ManifestHQ/status/2132898323409646062)

6. **AI-Hulud 攻击活动瞄准编码智能体，约 385 个仓库受影响**——安全公司 AIR 报告称，攻击者用窃取的 GitHub token 在约 50 个账号、385 个仓库植入恶意 agent 配置文件，Claude Code、Gemini CLI、Cursor、VS Code 等工具在开发者打开项目时可能读取配置并触发凭据窃取器；其中 12 月 7 日曾在 44 分钟内修改 345 个仓库（TechCrunch 12-15 报道，AIR 原报告 12-10）。来源：[AIR Security](https://www.air.security/blog-posts/ai-hulud)、[TechCrunch](https://techcrunch.com/2026/12/15/a-new-kind-of-cyberattack-is-targeting-coding-agents/)

7. **GitHub：Copilot Fusion 在编码 agent 任务上估算耗能比第二名低 41%**——GitHub 与 Microsoft AI for Good Lab 的估算分析称，Copilot Fusion Max 在 Terminal-Bench 4.1 上每次尝试平均约 471Wh、$6.02、成功率 71.2%，对比当时的第二名 Claude Code + Opus 5.5 Max（约 800Wh、$14.30、65.8%）；报告明确这是基于 token 用量的建模估算，并非直接实测（12-15）。来源：[GitHub Blog](https://blog.github.com/ai-and-ml/github-copilot/how-github-copilot-fusion-can-save-energy-on-coding-agent-tasks/)

8. **GitHub 12-16 日榜：Agent 项目继续占据增量前列**——第三方日榜显示近 24h Star 增量领先者包括 freefall（macOS 语音/屏幕代理，定位 OpenAI Skydive 开源替代，+5,907）、Orca（多 CLI 编码代理编排桌面环境，+2,915）、dsh-Go（DeepSeek Harness 的 Android 客户端，+2,611）与 Decepticon（红队 agent，+2,226）；Star 数为第三方统计口径，以仓库实时数据为准（12-16）。来源：[掘金日榜](https://juejin.cn/post/7719427367621787657)、[腾讯云开发者日榜](https://cloud.tencent.cn/developer/article/2812162)

---

## arXiv 新论文

检索说明：arXiv API 于北京时间 2026-12-16 08:50 左右查询 cs.AI / cs.CL / cs.MA / cs.LG，四个分类最新公开批次均提交于 2026-12-14 UTC（北京时间 12-15 凌晨）；12-15 UTC 当天的论文尚未公布。以下为近两天与智能体主题最相关的 5 篇：

1. **AtomHarness: Atomic-Level Harnessing for Efficient Agentic Robots** / [arXiv:2612.22959](https://arxiv.org/abs/2612.22959)（cs.RO/cs.AI/cs.CL，12-14 UTC）——把机器人任务拆成可检查的原子动作，LLM 只在规划与失败恢复时介入，冻结 VLA 在 LIBERO-PRO 上成功率提升 48.0 分，同时 LLM 调用降至约 1/7、输入 token 减少约 80 倍。

2. **From Zero to Evolved: Autonomous Model Development for Self-Improvement with Zevo** / [arXiv:2612.22933](https://arxiv.org/abs/2612.22933)（cs.AI/cs.CL，12-14 UTC）——Zevo 用多智能体系统自动完成「提出实验—训练—验证—调整策略」的模型改进闭环，14 次运行完成 139 轮训练、消耗 3,224 GPU 小时；独立测试集上比初始模型平均高 11.79 分，比人工训练参考高 4.57 分，代码已开源。

3. **KV-Cheese: Proactive Learned KV Eviction for Long-Horizon Agents** / [arXiv:2612.22802](https://arxiv.org/abs/2612.22802)（cs.CL，12-14 UTC）——针对长程工具型智能体的 KV 缓存压力，提出学习式主动淘汰：在驱逐约 60% KV 缓存的情况下匹配 FULL-KV 的 SWE-Bench Pro V2 通过率，多轮服务峰值吞吐提升约 40%，且避免无训练启发式常见的额外回合与工具调用。

4. **AS1Bench: Evaluating System-One Decisions Across the Agent Lifecycle** / [arXiv:2612.22634](https://arxiv.org/abs/2612.22634)（cs.AI/cs.CL，12-14 UTC）——构建覆盖智能体全生命周期的 15,696 条决策基准（8 个领域、80 项任务、18 个决策模型），模型准确率仅 44.3%–76.2%，其中长轨迹完成验证与多步失败定位是主要短板，数据集已发布于 Hugging Face。

5. **CMO-Bench: Measuring Marketing Judgment of AI Agents Across the Digital Campaign Lifecycle** / [arXiv:2612.22656](https://arxiv.org/abs/2612.22656)（cs.AI，12-14 UTC）——160 个数字营销任务、3,352 条证据锚定评分项；13 个前沿系统在文件交付关卡上通过率高达 99.4%，但平均得分仅 0.1272–0.2257，远低于专家参考 0.9913，集中暴露「会交付、不会判断」的执行—判断鸿沟。

---

## 检索备注

- 信息源覆盖：Hacker News Algolia API（agent 关键词、12-15 起、points > 20 与按时间查询）、GitHub Changelog/Blog、Anthropic Institute、NVIDIA 开发者博客、Sakana AI、a16z、AIR Security、TechCrunch、中文技术社区（掘金、腾讯云开发者），以及多组中英文 web_search 关键词。
- 未见近 24h 新内容：OpenAI、Google/DeepMind、DeepSeek、Hugging Face 的官方博客本次未发现新的 24h 内智能体条目；其最近的相关发布（OpenAI Skydive、Google Gemini Agent、DeepSeek V4.1-Flash-1214）均为 12-14 发布且已在 12-15 期覆盖，本期不重复。
- 未计入的旧闻/未证实内容：Anthropic「Worse Together」多智能体协作研究页面标注日期为 2026-11-11，12-15 在 HN 重新出现，非近 24h 新内容；Perplexity「Browser in the Agent API」官方博客日期为 2026-12-10，同样非新发布；HN 上「Gemini 3.7 Flash」讨论对应的模型并非 12-15 首发，未按新模型计入；「Peter Steinberger 加入 OpenAI」可追溯到此前的 2026 年报道，未列入。HN 低分 Show HN（如 Mash 多智能体 harness）缺少外部印证，未写入正文。
- 日期与口径：条目日期按发布源标注，AI-Hulud 的原报告为 12-10、TechCrunch 新报道为 12-15；GitHub 日榜 Star 增量为第三方统计，Sakana 与 GitHub Copilot Fusion 的性能数据分别为厂商自测与估算分析，正文已注明。
- arXiv 检索走官方 API（`sortBy=submittedDate&sortOrder=descending`，cs.AI / cs.CL / cs.MA / cs.LG 分别查询），编号均复制自 API 返回内容；截至查询时刻 12-15 UTC 提交的论文尚未公布，故入选条目提交日期均为 12-14 UTC。
