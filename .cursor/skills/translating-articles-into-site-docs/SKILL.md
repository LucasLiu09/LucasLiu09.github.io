---
name: translating-articles-into-site-docs
description: Use when the user asks to translate an external article, blog post, or engineering write-up into a Chinese document on this Docusaurus site (翻译、译文、保持原文结构、下载配图、输出为站点文档) and publish it under Talk about AI.
---

# 把外部文章译成站点文档

## Overview

站点上的译文是中文版的原文，外加一个两行的出处块。出处块不是译者前言。

## When to Use

- 用户给出外部文章，要求译成中文、保留结构、取回图片，并放到本站。
- 不要用于「AI 周观点」、本人随笔，或只要摘要不要全文的请求。

## 文档长什么样

路径：`docs/ai-thinking/translations/<英文短名>.md`。图放在同目录的 `img/`。侧边栏显示名是「引用」，目录路径保持 `translations`。不要把文章放到 `docs/ai-thinking/` 根目录，也不要另建栏目。

前言用 `title`、`description`、`keywords`、`tags: [AI, GenAI]`。原文有标题时，`title` 和文内一级标题都是该标题的译文，不另写概括。不设 `sidebar_label`，侧边栏用这同一个标题。

标题下先写副标题（原文导语的中文），然后是出处块，且只有这两行：

```markdown
:::info 译文说明
原文：[原文标题](原文 URL)

来源所属：发布者的名字
:::
```

`来源所属` 是页面上的发布者，写到名字为止：公司写公司名，实验室写实验室名，个人博客写作者名。名字后面不加字。

原文页面若有分类、产品、作者、日期、阅读时间，放在出处块**后面**的表格里，不放进出处块。

## 正文

- 标题层级、列表、链接、顺序与原文一致。Pro tip 写成 `:::tip 实践建议`。
- 专业用语译成中文，首次出现时括号留英文。产品名不译。
- 每张图下载到 `img/`，用相对路径引用。不外链，不重绘。图题用中文。图内有文字时，图题下加一段 **图中文字**。
- 图如果画在页面的 SVG 里，没有图片地址，就把这份 SVG 存成文件。颜色若写成页面的 CSS 变量，换成该页浅色主题里已经算出的色值，让文件离开原站仍能显示。站点若另有 Markdown 版本，正文以它为准，图仍从网页取。
- 发布前在浏览器里打开该页，确认出处块是两行、图片能显示。

## 示例

Example Labs 的工程博客译成：

```markdown
:::info 译文说明
原文：[How teams evaluate coding agents](https://example.com/blog/evaluate-coding-agents)

来源所属：Example Labs
:::

| 字段 | 内容 |
| :--- | :--- |
| 作者 | Dana Okonkwo |
| 日期 | 2026 年 3 月 3 日 |
| 阅读时间 | 6 分钟 |
```

个人博客 `samlee.blog` 的来源所属是 `Sam Lee`。实验室自己的笔记页，来源所属是该实验室的名字。

## 快速对照

| 位置 | 写什么 |
| :--- | :--- |
| 译文说明 | 原文链接，加来源所属的名字 |
| 说明后面的表 | 原文侧栏里已有的作者、日期、分类 |
| 正文 | 术语首次附英文 |
| 图下 | 中文图题；图内有字再加图中文字 |

## 常见错误

把术语表、翻译原则、插图处理、翻译日期，或「非官方 / 非公司」写进出处块。这些句子不属于这两行。用户说「说明写完整一点」时，完整指这两行都在，不是把前言写长。
