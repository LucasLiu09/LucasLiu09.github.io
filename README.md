# Lucas's Notebook

个人知识站，用 [Docusaurus](https://docusaurus.io/) 3.7 生成静态页面，发布在 [https://lucasliu09.github.io](https://lucasliu09.github.io)。

站点语言为简体中文。首页主入口是 Odoo 文档。

## 内容

导航栏对应四套文档，侧边栏定义在 `sidebars.js`：

| 导航 | 目录 | 说明 |
| :--- | :--- | :--- |
| Odoo | `docs/odoo/` | 主体。部署配置、开发笔记、源码解析、前端、自定义模块 |
| Talk about AI | `docs/GenAI/` | 生成式 AI、提示词、面向 Odoo 的开发流程 |
| Project Management | `docs/project_manager/` | 项目管理笔记，按目录自动生成侧边栏 |
| Docusaurus | `docs/intro.md`、`docs/tutorial-basics/`、`docs/tutorial-extras/` | 建站时留下的官方教程 |

`docs/others/` 里的 Git、Python 笔记挂在 Odoo 侧边栏下。博客已关闭。

只有 `docs/` 会进入站点。`draft/` 和 `lsy_draft/` 是未发布草稿。

新增一篇已有分类下的文档时：文件放到 `docs/` 对应目录。该分类若是手写侧边栏，还要在 `sidebars.js` 里登记路径；`odoo/install`、`project_manager`、`GenAI` 的部分目录是自动生成的，放进目录即可。

## 本地开发

需要 Node.js 18 或更高版本。依赖以 `package-lock.json` 为准，使用 npm。

```bash
npm install
npm start
```

`npm start` 启动本地预览，默认地址 `http://localhost:3000`。保存文档后会自动刷新。

```bash
npm run build   # 产物输出到 build/
npm run serve   # 本地预览构建结果
```

站点配置在 `docusaurus.config.js`。断掉的文档链接会让构建失败。

## 发布

推送到 `main` 后，GitHub Actions（`.github/workflows/deploy.yml`）会安装依赖、执行 `npm run build`，并把 `build/` 部署到 GitHub Pages。

线上地址：https://lucasliu09.github.io
