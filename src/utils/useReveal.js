import {useEffect, useRef} from 'react';

/**
 * 滚动进入视口时给元素加上 `is-visible` 类，配合 CSS 做淡入。
 * 只触发一次；用户偏好减少动效或浏览器不支持时直接显示。
 * 初始隐藏由元素自身上的 `reveal-init` 类触发（JS 可用时才加），
 * 这样脚本失败时内容仍然可见。
 */
export default function useReveal({threshold = 0.15, rootMargin = '0px 0px -8% 0px'} = {}) {
  const ref = useRef(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    if (
      typeof window === 'undefined' ||
      !('IntersectionObserver' in window) ||
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      el.classList.add('is-visible');
      return;
    }

    el.classList.add('reveal-init');

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        }
      },
      {threshold, rootMargin},
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [threshold, rootMargin]);

  return ref;
}
