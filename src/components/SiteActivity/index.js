import {useEffect, useRef, useState} from 'react';
import Link from '@docusaurus/Link';
import Heading from '@theme/Heading';
import useReveal from '@site/src/utils/useReveal';
import styles from './styles.module.css';

const TIMELINE_DAYS = 8;

const TYPE_LABELS = {
  blog: '博客',
  doc: '文档',
};

function pad(value) {
  return `${value}`.padStart(2, '0');
}

/** 一组数字从 0 数到目标值，只做一次；减少动效偏好或 SSR 时直接显示最终值。 */
function useCountUp(targets, duration = 900) {
  const ref = useRef(null);
  const [values, setValues] = useState(targets);
  const key = targets.join(',');

  useEffect(() => {
    const currentTargets = key.split(',').map(Number);
    const el = ref.current;
    if (!el || typeof window === 'undefined') return;

    if (
      !('IntersectionObserver' in window) ||
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      setValues(currentTargets);
      return;
    }

    let frame;
    let start;
    setValues(currentTargets.map(() => 0));

    const run = (now) => {
      if (start === undefined) start = now;
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setValues(currentTargets.map((target) => Math.round(target * eased)));
      if (progress < 1) frame = requestAnimationFrame(run);
    };

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          observer.disconnect();
          frame = requestAnimationFrame(run);
        }
      },
      {threshold: 0.4},
    );
    observer.observe(el);

    return () => {
      observer.disconnect();
      if (frame) cancelAnimationFrame(frame);
    };
  }, [key, duration]);

  return [values, ref];
}

function formatDay(timestamp) {
  const date = new Date(timestamp);
  return `${date.getFullYear()}年${date.getMonth() + 1}月${date.getDate()}日`;
}

function relativeLabel(timestamp, now) {
  const diffDays = Math.floor((startOfDay(now) - startOfDay(timestamp)) / 86400000);
  if (diffDays <= 0) return '今天';
  if (diffDays === 1) return '昨天';
  if (diffDays < 7) return `${diffDays} 天前`;
  return null;
}

function startOfDay(timestamp) {
  const date = new Date(timestamp);
  return new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime();
}

/** 日期跟栏头统一：今年用「12.18」，往年补上「2025.12.18」。 */
function formatListDate(timestamp, today) {
  const date = new Date(timestamp);
  const monthDay = `${pad(date.getMonth() + 1)}.${pad(date.getDate())}`;
  return date.getFullYear() === today.getFullYear() ? monthDay : `${date.getFullYear()}.${monthDay}`;
}

/** 按当天更新次数分三档：0 次留空，1 次 / 2 次 / 3 次以上逐档加深。 */
function heatLevel(count) {
  if (count <= 0) return 0;
  if (count === 1) return 1;
  if (count === 2) return 2;
  return 3;
}

export default function SiteActivity({activity}) {
  if (!activity) return null;
  const {updatedAt, timeline, items, featured, totalDocs, totalPosts} = activity;
  if (!updatedAt || !items || items.length === 0) return null;

  // 这是静态页面，「今天」按构建时间算，构建后日期相对变化不会更新。
  const today = new Date(updatedAt);
  const recent = relativeLabel(updatedAt, updatedAt);
  const activeDays = timeline.filter((cell) => cell.count > 0).length;
  const activitySummary = `近 ${TIMELINE_DAYS} 天有 ${activeDays} 天在更新`;
  const heatmapSummary = timeline
    .filter((cell) => cell.count > 0)
    .map((cell) => `${cell.label} ${cell.count} 次`)
    .join('，');

  const revealRef = useReveal();
  const [[docsCount, postsCount], countRef] = useCountUp([totalDocs, totalPosts]);

  return (
    <section className={styles.activity} aria-labelledby="site-activity-title">
      <div ref={revealRef} className={`${styles.inner} reveal`}>
        <div className={styles.intro}>
          <Heading as="h2" id="site-activity-title" className={styles.title}>
            最近更新
            {recent && <span className={styles.recent}>{recent}</span>}
          </Heading>
          <p className={styles.when}>
            最近更新于 <time dateTime={today.toISOString()}>{formatDay(updatedAt)}</time>
          </p>
          <p className={styles.meta} ref={countRef}>
            共 <span>{docsCount}</span> 篇文档 · <span>{postsCount}</span> 篇文章
          </p>

          <figure className={styles.heatmap}>
            <div className={styles.timeline}>
              {timeline.map((cell, index) => (
                <span
                  key={cell.date}
                  className={styles.cellWrap}
                  style={{'--heat-index': index}}>
                  <span
                    className={styles.cell}
                    data-level={heatLevel(cell.count)}
                    title={`${cell.label}：${cell.count} 次更新`}
                  />
                  <span className={styles.cellDay}>{formatWeekday(cell.date)}</span>
                </span>
              ))}
            </div>
            <p className={styles.legend}>
              <span>{activitySummary}</span>
              <span className={styles.scale}>
                <span className={styles.scaleLabel}>少</span>
                <span className={styles.scaleCell} data-level="0" />
                <span className={styles.scaleCell} data-level="1" />
                <span className={styles.scaleCell} data-level="2" />
                <span className={styles.scaleCell} data-level="3" />
                <span className={styles.scaleLabel}>多</span>
              </span>
            </p>
            <figcaption className={styles.srOnly}>
              {activitySummary}：{heatmapSummary}
            </figcaption>
          </figure>

          <Link className={styles.more} to="/blog">
            查看全部动态 →
          </Link>
        </div>

        <div>
          {featured && (
            <Link className={`${styles.featured} hoverLine`} to={featured.href}>
              <span className={styles.featuredKicker}>
                <span className={styles.featuredBadge}>头条</span>
                <time dateTime={new Date(featured.date).toISOString()}>
                  {formatListDate(featured.date, today)}
                </time>
                {featured.tags && featured.tags.length > 0 && (
                  <span className={styles.featuredTags}>{featured.tags.slice(0, 2).join(' · ')}</span>
                )}
              </span>
              <span className={styles.featuredTitle}>{featured.title}</span>
              {featured.description && (
                <span className={styles.featuredLead}>{featured.description}</span>
              )}
            </Link>
          )}

          <ol className={styles.list}>
            {items.map((item) => (
              <li key={item.href}>
                <Link className={`${styles.item} hoverLine`} to={item.href}>
                  <span className={styles.type} data-type={item.type}>
                    {TYPE_LABELS[item.type] || item.type}
                  </span>
                  <span className={styles.itemBody}>
                    <span className={styles.itemTitle}>{item.title}</span>
                    <span className={styles.itemMeta}>
                      {item.meta}
                      {item.description && <span className={styles.itemDesc}>{item.description}</span>}
                    </span>
                  </span>
                  <time className={styles.date} dateTime={new Date(item.date).toISOString()}>
                    {formatListDate(item.date, today)}
                  </time>
                </Link>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}

const WEEKDAYS = ['日', '一', '二', '三', '四', '五', '六'];

function formatWeekday(timestamp) {
  return WEEKDAYS[new Date(timestamp).getDay()];
}
