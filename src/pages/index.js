import Link from '@docusaurus/Link';
import useBaseUrl from '@docusaurus/useBaseUrl';
import useDocusaurusContext from '@docusaurus/useDocusaurusContext';
import {usePluginData} from '@docusaurus/useGlobalData';
import Layout from '@theme/Layout';
import Heading from '@theme/Heading';
import SiteActivity from '@site/src/components/SiteActivity';
import styles from './index.module.css';

const credentials = [
  {
    date: '2023.05.27',
    dateTime: '2023-05-27',
    name: 'PMP',
    detail: 'PMI',
  },
  {
    date: '2023.09.15',
    dateTime: '2023-09-15',
    name: 'CSPM-2',
    detail: '中国标准化协会',
  },
  {
    date: '2024.05.10',
    dateTime: '2024-05-10',
    name: 'PRINCE2',
    detail: 'Practitioner · PeopleCert',
  },
  {
    date: '2026.09.14',
    dateTime: '2026-09-14',
    name: 'CSPM-3',
    detail: '中国标准化协会',
  },
];

const startHere = [
  {
    href: '/docs/odoo/dev_notes/models/model_access',
    title: '权限体系',
    note: '组、访问权与记录规则',
  },
  {
    href: '/docs/odoo/dev_notes/front-end/fields/field_component_dev_guide',
    title: 'Field 开发指南',
    note: '字段组件的写法',
  },
  {
    href: '/docs/odoo/dev_notes/source_code_analysis/components/component',
    title: 'Owl Component',
    note: '组件的实现',
  },
];

function HomepageHeader() {
  const {siteConfig} = useDocusaurusContext();
  const mark = useBaseUrl('/img/home/lucas_smh.jpg');

  return (
    <header className={styles.masthead}>
      <div className={styles.mastheadInner}>
        <div className={styles.intro}>
          <Heading as="h1" className={styles.title}>
            {siteConfig.title}
          </Heading>
          <p className={styles.tagline}>{siteConfig.tagline}</p>
          <p className={styles.lead}>
            主要记录 Odoo 的开发，用法与源码一并收录。生成式 AI 与项目管理附于其后。
          </p>
          <div className={styles.actions}>
            <Link className={styles.primary} to="/docs/odoo/">
              查阅 Odoo
            </Link>
            <Link className={styles.secondary} to="/blog">
              AI 资讯
            </Link>
            <Link className={styles.tertiary} to="/docs/project_manager/">
              项目管理
            </Link>
            <Link className={styles.tertiary} to="/about">
              关于本站
            </Link>
          </div>
        </div>
        <div className={styles.mark}>
          <img src={mark} alt="" width="1024" height="1024" loading="lazy" />
        </div>
      </div>
    </header>
  );
}

function SectionHeading({children}) {
  return (
    <Heading as="h2" className={styles.sectionTitle}>
      {children}
    </Heading>
  );
}

function StartHere() {
  return (
    <section className={styles.section}>
      <div className={styles.sectionInner}>
        <SectionHeading>选读</SectionHeading>
        <ol className={styles.startList}>
          {startHere.map((item) => (
            <li key={item.href}>
              <Link className={styles.startLink} to={item.href}>
                <span className={styles.startName}>{item.title}</span>
                <span className={styles.startNote}>{item.note}</span>
              </Link>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

function Credentials() {
  return (
    <section className={styles.section}>
      <div className={styles.sectionInner}>
        <SectionHeading>资质</SectionHeading>
        <ol className={styles.timeline}>
          {credentials.map((item) => (
            <li key={item.name} className={styles.event}>
              <Link className={styles.eventLink} to="/docs/project_manager/">
                <time dateTime={item.dateTime}>{item.date}</time>
                <span className={styles.eventName}>{item.name}</span>
                <span className={styles.eventDetail}>{item.detail}</span>
              </Link>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

export default function Home() {
  const activity = usePluginData('site-activity');

  return (
    <Layout
      title="首页"
      description="Lucas 的笔记。以 Odoo 16 的开发为主，另有生成式 AI 与项目管理。">
      <main className={styles.page}>
        <HomepageHeader />
        <StartHere />
        <SiteActivity activity={activity} />
        <Credentials />
      </main>
    </Layout>
  );
}
