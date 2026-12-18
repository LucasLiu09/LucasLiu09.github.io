import React from 'react';
import clsx from 'clsx';
import useDocusaurusContext from '@docusaurus/useDocusaurusContext';
import styles from './styles.module.css';

/**
 * 高亮：泼墨式笔触叠底。
 *
 * 用法：
 *   <Mark>需要强调的文字</Mark>                     // 用配置里的默认颜色与动画
 *   <Mark color="blue">文字</Mark>
 *   <Mark animate={false}>文字</Mark>               // 关闭入场动画
 *
 * color 可选：amber / rose / red / yellow / green / teal / blue / purple / pink / gray
 * 默认值来自 docusaurus.config.js 的 customFields.mark（color / animate）。
 */
export const MARK_COLORS = [
  'amber',
  'rose',
  'red',
  'yellow',
  'green',
  'teal',
  'blue',
  'purple',
  'pink',
  'gray',
];

const FALLBACK_COLOR = 'amber';

export default function Mark({children, className, color, animate}) {
  const {siteConfig} = useDocusaurusContext();
  const defaults = siteConfig?.customFields?.mark ?? {};

  const defaultColor = MARK_COLORS.includes(defaults.color) ? defaults.color : FALLBACK_COLOR;
  const defaultAnimate = typeof defaults.animate === 'boolean' ? defaults.animate : true;

  const requestedColor = color ?? defaultColor;
  const resolvedColor = MARK_COLORS.includes(requestedColor) ? requestedColor : defaultColor;
  const resolvedAnimate = animate ?? defaultAnimate;

  return (
    <span
      className={clsx(styles.mark, className)}
      data-color={resolvedColor}
      data-animate={resolvedAnimate ? 'true' : 'false'}>
      {children}
    </span>
  );
}
