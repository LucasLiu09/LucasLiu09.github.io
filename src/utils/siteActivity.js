import fs from 'fs';
import path from 'path';
import {fileURLToPath} from 'url';
import {execFileSync} from 'child_process';
import {parseMarkdownFile, DEFAULT_PARSE_FRONT_MATTER} from '@docusaurus/utils';

const SITE_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const BLOG_DIR = path.join(SITE_DIR, 'blog');
const DOCS_DIR = path.join(SITE_DIR, 'docs');

const LAST_COMMIT_CACHE = new Map();

/**
 * 文件的最后提交时间（毫秒）。CI 是全新 checkout，文件 mtime 都是构建时间，
 * 不能作为“最近更新”的日期，所以优先用 git 提交时间；拿不到再退回 mtime。
 */
function lastCommitTime(file, fallback) {
  const key = path.relative(SITE_DIR, file).replace(/\\/g, '/');
  if (LAST_COMMIT_CACHE.has(key)) return LAST_COMMIT_CACHE.get(key) ?? fallback;

  let result = null;
  try {
    const out = execFileSync('git', ['log', '-1', '--format=%ct', '--', key], {
      cwd: SITE_DIR,
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'ignore'],
    }).trim();
    if (out) result = Number(out) * 1000;
  } catch {
    result = null;
  }
  LAST_COMMIT_CACHE.set(key, result);
  return result ?? fallback;
}

const DOC_SECTIONS = {
  odoo: 'Odoo',
  GenAI: 'Talk about AI',
  project_manager: '项目管理',
  'ai-thinking': 'Talk about AI',
  others: '其他',
};

/** 更新时间轴展示最近几天的格子，含最新更新当天。 */
export const TIMELINE_DAYS = 8;

/**
 * 首页底部「最近更新」的数据，只在构建时（Node 侧）生成：博客文章与文档的
 * 标题、链接、日期和最后修改时间，以及最近几天的更新活跃情况。
 * 某个来源读不到时退回空列表，不影响首页构建。
 */
export default async function loadSiteActivity({maxItems = 6} = {}) {
  const byModified = (a, b) => b.modified - a.modified;
  const posts = await loadBlogPosts();
  const docs = await loadDocs();
  const all = [...posts, ...docs];

  // 最新一篇博客做头条展示；其余条目仍按 博客+文档 混合，各取前几条合并。
  const featured = [...posts].sort((a, b) => b.date - a.date)[0] || null;
  const feed = new Map();
  for (const item of [...posts.sort((a, b) => b.date - a.date).slice(0, 4), ...docs.sort(byModified).slice(0, 4)]) {
    feed.set(item.href, item);
  }
  const items = [...feed.values()]
    .filter((item) => !featured || item.href !== featured.href)
    .sort((a, b) => b.date - a.date || b.modified - a.modified)
    .slice(0, maxItems);
  const latest = all.reduce((max, item) => Math.max(max, item.modified), 0);

  return {
    updatedAt: latest || null,
    timeline: latest ? buildTimeline(all, latest) : [],
    featured,
    items,
    totalDocs: docs.length,
    totalPosts: posts.length,
  };
}

async function loadBlogPosts() {
  const authors = readAuthors();
  const posts = [];

  for (const file of listMarkdownFiles(BLOG_DIR)) {
    const parsed = await parseFile(file);
    if (!parsed) continue;
    const {frontMatter} = parsed;
    const stat = fs.statSync(file);
    const date = toDate(frontMatter.date, stat.mtime);
    posts.push({
      type: 'blog',
      title: frontMatter.title || parsed.contentTitle || path.basename(file, '.md'),
      href: `/blog/${frontMatter.slug || path.basename(file, '.md')}`,
      date,
      modified: lastCommitTime(file, stat.mtimeMs),
      meta: resolveAuthor(frontMatter.authors, authors),
      description: frontMatter.description || '',
      tags: parseTags(frontMatter.tags),
    });
  }
  return posts;
}

async function loadDocs() {
  const docs = [];

  for (const file of listMarkdownFiles(DOCS_DIR)) {
    const parsed = await parseFile(file);
    if (!parsed) continue;
    const {frontMatter} = parsed;
    const stat = fs.statSync(file);
    const rel = path.relative(DOCS_DIR, file).replace(/\\/g, '/');
    const modified = lastCommitTime(file, stat.mtimeMs);
    docs.push({
      type: 'doc',
      title: frontMatter.title || parsed.contentTitle || path.basename(file, '.md'),
      href: docHref(rel),
      date: new Date(modified),
      modified,
      meta: DOC_SECTIONS[rel.split('/')[0]] || '文档',
      description: frontMatter.description || '',
    });
  }
  return docs;
}

async function parseFile(file) {
  const fileContent = fs.readFileSync(file, 'utf8');
  try {
    return await parseMarkdownFile({
      filePath: file,
      fileContent,
      parseFrontMatter: DEFAULT_PARSE_FRONT_MATTER,
    });
  } catch {
    // front matter 写坏的文档不参与活动统计。
    return null;
  }
}

/** 博客作者在 blog/authors.yml 里定义，这里只按缩进取 name 字段。 */
function readAuthors() {
  try {
    const raw = fs.readFileSync(path.join(BLOG_DIR, 'authors.yml'), 'utf8');
    const authors = {};
    let current = null;
    for (const line of raw.split(/\r?\n/)) {
      const key = line.match(/^([^\s#][^:]*):\s*$/);
      if (key) {
        current = key[1].trim();
        authors[current] = {name: current};
      }
      const name = line.match(/^\s+name:\s*(.+?)\s*$/);
      if (name && current) {
        authors[current].name = name[1].replace(/^['"]|['"]$/g, '');
      }
    }
    return authors;
  } catch {
    return {};
  }
}

function resolveAuthor(value, authors) {
  const first = Array.isArray(value) ? value[0] : value;
  const author = first ? authors[first] : null;
  return (author && (author.name || first)) || 'Lucas';
}

function toDate(value, fallback) {
  if (value === undefined || value === null || value === '') return fallback;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? fallback : date;
}

/** 博客标签在 blog/tags.yml 里有中文 label；没有的用原 key。 */
function parseTags(value) {
  const keys = Array.isArray(value) ? value : value ? [value] : [];
  const labels = readTagLabels();
  return keys.map((key) => labels[key] || String(key)).filter(Boolean);
}

function readTagLabels() {
  try {
    const raw = fs.readFileSync(path.join(BLOG_DIR, 'tags.yml'), 'utf8');
    const labels = {};
    let current = null;
    for (const line of raw.split(/\r?\n/)) {
      const key = line.match(/^([^\s#][^:]*):\s*$/);
      if (key) {
        current = key[1].trim();
        labels[current] = current;
      }
      const label = line.match(/^\s+label:\s*(.+?)\s*$/);
      if (label && current) {
        labels[current] = label[1].replace(/^['"]|['"]$/g, '');
      }
    }
    return labels;
  } catch {
    return {};
  }
}

function docHref(rel) {
  const noExt = rel.replace(/\.(md|mdx)$/i, '');
  const parts = noExt.split('/');
  const name = parts.pop().toLowerCase();
  if (name === 'index' || name === 'readme') {
    return parts.length > 0 ? `/docs/${parts.join('/')}` : '/docs';
  }
  return `/docs/${noExt}`;
}

function buildTimeline(all, latestTime) {
  const counts = new Map();
  for (const item of all) {
    const key = dayKey(new Date(item.modified));
    counts.set(key, (counts.get(key) || 0) + 1);
  }

  const latest = new Date(latestTime);
  const cells = [];
  for (let offset = TIMELINE_DAYS - 1; offset >= 0; offset -= 1) {
    const date = new Date(latest.getFullYear(), latest.getMonth(), latest.getDate() - offset);
    cells.push({
      date: date.getTime(),
      label: `${date.getMonth() + 1}/${date.getDate()}`,
      count: counts.get(dayKey(date)) || 0,
    });
  }
  return cells;
}

function dayKey(date) {
  return `${date.getFullYear()}-${date.getMonth() + 1}-${date.getDate()}`;
}

function listMarkdownFiles(dir) {
  const found = [];
  if (!fs.existsSync(dir)) return found;

  const walk = (current) => {
    for (const entry of fs.readdirSync(current, {withFileTypes: true})) {
      const full = path.join(current, entry.name);
      if (entry.isDirectory()) {
        walk(full);
      } else if (/\.(md|mdx)$/i.test(entry.name) && !entry.name.startsWith('_')) {
        found.push(full);
      }
    }
  };
  walk(dir);
  return found;
}
