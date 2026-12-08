// @ts-check
// `@type` JSDoc annotations allow editor autocompletion and type checking
// (when paired with `@ts-check`).
// There are various equivalent ways to declare your Docusaurus config.
// See: https://docusaurus.io/docs/api/docusaurus-config

import {themes as prismThemes} from 'prism-react-renderer';
import officePreviewRemark from './src/plugins/officePreviewRemark.js';

// This runs in Node.js - Don't use client-side code here (browser APIs, JSX...)

/** @type {import('@docusaurus/types').Config} */
const config = {
  title: "Lucas's Notebook",
  tagline: '分享思考 · 记录成长 · 探索世界',
  favicon: 'img/home/favicon.ico',

  // Set the production url of your site here
  url: 'https://lucasliu09.github.io',
  // Set the /<baseUrl>/ pathname under which your site is served
  // For GitHub pages deployment, it is often '/<projectName>/'
  baseUrl: '/',

  // GitHub pages deployment config.
  // If you aren't using GitHub pages, you don't need these.
  organizationName: 'LucasLiu09', // Usually your GitHub org/user name.
  projectName: 'LucasLiu09.github.io', // Usually your repo name.

  onBrokenLinks: 'throw',
  onBrokenMarkdownLinks: 'warn',

  // Even if you don't use internationalization, you can use this field to set
  // useful metadata like html lang. For example, if your site is Chinese, you
  // may want to replace "en" with "zh-Hans".
  i18n: {
    defaultLocale: 'zh-cn',
    locales: ['zh-cn'],
  },

  presets: [
    [
      'classic',
      /** @type {import('@docusaurus/preset-classic').Options} */
      ({
        docs: {
          sidebarPath: './sidebars.js',
          include: ['**/*.md', '**/*.mdx', '**/**/*.md', '**/**/*.mdx'],
          // AI 周观点：文件名为 YYYY-Www，默认按文件名升序（旧在前），
          // 反转为最新一期排在最前。该分类嵌套在 ai-thinking 自动生成结果内，
          // 需要递归找到分类后反转其 items。
          async sidebarItemsGenerator({defaultSidebarItemsGenerator, ...args}) {
            const items = await defaultSidebarItemsGenerator(args);
            if (args.item?.dirName !== 'ai-thinking') {
              return items;
            }
            const reverseWeeklyRadar = (list) =>
              list.map((it) => {
                if (it.type !== 'category') {
                  return it;
                }
                return {
                  ...it,
                  items:
                    it.label === 'AI 周观点'
                      ? [...it.items].reverse()
                      : reverseWeeklyRadar(it.items),
                };
              });
            return reverseWeeklyRadar(items);
          },
          // Please change this to your repo.
          // Remove this to remove the "edit this page" links.
          editUrl:
            'https://github.com/LucasLiu09/LucasLiu09.github.io/blob/main',
          showLastUpdateAuthor: true,
          showLastUpdateTime: true,
          // :::office 会在文档链接变成站点资源之后，再换成预览组件。
          remarkPlugins: [officePreviewRemark],
        },
        blog: false,
//        blog: {
//          showReadingTime: true,
//          feedOptions: {
//            type: ['rss', 'atom'],
//            xslt: true,
//          },
//          // Please change this to your repo.
//          // Remove this to remove the "edit this page" links.
//          editUrl:
//            'https://github.com/facebook/docusaurus/tree/main/packages/create-docusaurus/templates/shared/',
//          // Useful options to enforce blogging best practices
//          onInlineTags: 'warn',
//          onInlineAuthors: 'warn',
//          onUntruncatedBlogPosts: 'warn',
//        },
        theme: {
          customCss: './src/css/custom.css',
        },
      }),
    ],
  ],

  plugins: [
    'plugin-image-zoom',
    './src/plugins/mermaidD3Transition.js',
  ],

  // 官方 Mermaid 主题会替换经典主题里的空 Mermaid 组件。
  themes: ['@docusaurus/theme-mermaid'],

  markdown: {
    mermaid: true,
  },

  themeConfig:
    /** @type {import('@docusaurus/preset-classic').ThemeConfig & import('@docusaurus/theme-mermaid').UserThemeConfig} */
    ({
      // Replace with your project's social card
      image: 'img/home/social-card.jpg',
      navbar: {
        title: 'Notebook',
        logo: {
          alt: 'Lucas',
          src: 'img/home/lucas_smh.jpg',
        },
        items: [
          {
            type: 'docSidebar',
            sidebarId: 'odooSidebar',
            position: 'right',
            label: 'Odoo',
          },
          {
            type: 'docSidebar',
            sidebarId: 'aiThinkingSidebar',
            position: 'right',
            label: 'Talk about AI',
          },
          {
            type: 'docSidebar',
            sidebarId: 'projectManagerSidebar',
            position: 'right',
            label: 'Project Management',
          },
          {
            href: 'https://github.com/LucasLiu09/LucasLiu09.github.io',
            label: 'GitHub',
            position: 'right',
          },
          {
            href: 'https://www.gov.cn/yaowen/liebiao/202603/content_7062633.htm',
            label: '《十五五规划纲要》',
            position: 'left',
          },
        ],
      },
      footer: {
        style: 'light',
        links: [
          {
            title: '笔记',
            items: [
              {
                label: 'Odoo',
                to: '/docs/odoo/',
              },
              {
                label: '生成式 AI',
                to: '/docs/GenAI/',
              },
              {
                label: '项目管理',
                to: '/docs/project_manager/',
              },
            ],
          },
          {
            title: '联系',
            items: [
              {
                label: 'liusenyuan_09@163.com',
                href: 'mailto:liusenyuan_09@163.com',
              },
            ],
          },
          {
            title: '更多',
            items: [
              {
                label: 'GitHub',
                href: 'https://github.com/LucasLiu09',
              },
              {
                label: '引用：《十五五规划纲要》- PDF',
                href: 'https://www.ndrc.gov.cn/fggz/fzzlgh/gjfzgh/202603/U020260317369114704096.pdf',
              }
            ],
          },
        ],
        copyright: `© ${new Date().getFullYear()} Lucas's Notebook`,
      },
      mermaid: {
        theme: {
          light: 'base',
          dark: 'base',
        },
        options: {
          // 默认字体不含中文，节点文字会缺字。
          fontFamily: 'Segoe UI, PingFang SC, Microsoft YaHei, sans-serif',
        },
      },
      prism: {
        theme: prismThemes.github,
        darkTheme: prismThemes.dracula,
      },
      algolia:{
        appId: 'R4SYYWL693',
        apiKey: '6cf932422043ac87c4e1e7efb5db3445',
        indexName: 'lucasliu09io',
        // Optional: see doc section below
        contextualSearch: true,
      },
      imageZoom: {
        // CSS selector to apply the plugin to, defaults to '.markdown img'
        selector: '.markdown img',
        // Optional medium-zoom options
        // see: https://www.npmjs.com/package/medium-zoom#options
        // options: {
        //   margin: 24,
        //   background: '#BADA55',
        //   scrollOffset: 0,
        //   container: '#zoom-container',
        //   template: '#zoom-template',
        // },
      },
    }),
};

export default config;
