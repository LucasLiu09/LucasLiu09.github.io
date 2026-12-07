import React from 'react';
import useDocusaurusContext from '@docusaurus/useDocusaurusContext';

import styles from './styles.module.css';

const VIEWER = 'https://view.officeapps.live.com/op/view.aspx?src=';
const OFFICE_EXT = /\.(?:doc|docx|xls|xlsx|ppt|pptx)(?:$|[?#])/i;

function publishedUrl(src, siteUrl) {
  if (/^https?:\/\//i.test(src)) {
    return src;
  }
  const origin = siteUrl.replace(/\/$/, '');
  return origin + (src.startsWith('/') ? src : `/${src}`);
}

function viewerSrc(fileUrl) {
  let once = fileUrl;
  try {
    once = decodeURI(fileUrl);
  } catch {
    once = fileUrl;
  }
  return VIEWER + encodeURIComponent(once);
}

export default function OfficePreview({src, title = '文档预览', height = 640}) {
  const {siteConfig} = useDocusaurusContext();

  if (!src || typeof src !== 'string') {
    return <p>缺少可预览的文档地址。</p>;
  }
  if (!OFFICE_EXT.test(src.split('#')[0])) {
    return <p>这个地址不是 Word、Excel 或 PowerPoint 文件。</p>;
  }

  const fileUrl = publishedUrl(src, siteConfig.url);
  const frameSrc = viewerSrc(fileUrl);
  const frameHeight = Number(height) > 0 ? Number(height) : 640;
  const downloadHref = /^https?:\/\//i.test(src) ? src : src;

  return (
    <figure className={styles.frame}>
      <figcaption className={styles.bar}>
        <span className={styles.title}>{title}</span>
        <span className={styles.actions}>
          <a href={frameSrc} target="_blank" rel="noopener noreferrer">
            新窗口打开
          </a>
          <a href={downloadHref} target="_blank" rel="noopener noreferrer">
            下载
          </a>
        </span>
      </figcaption>
      <iframe
        className={styles.viewer}
        title={title}
        src={frameSrc}
        style={{height: frameHeight}}
        loading="lazy"
        referrerPolicy="no-referrer-when-downgrade"
      />
    </figure>
  );
}
