import Link from '@docusaurus/Link';
import useBaseUrl from '@docusaurus/useBaseUrl';
import useDocusaurusContext from '@docusaurus/useDocusaurusContext';
import {usePluginData} from '@docusaurus/useGlobalData';
import Layout from '@theme/Layout';
import Heading from '@theme/Heading';
import SiteActivity from '@site/src/components/SiteActivity';
import useReveal from '@site/src/utils/useReveal';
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
        <div className={`${styles.intro} heroEnter`}>
          <Heading as="h1" className={styles.title} style={{'--enter-index': 0}}>
            {siteConfig.title}
          </Heading>
          <p className={styles.tagline} style={{'--enter-index': 1}}>
            {siteConfig.tagline}
          </p>
          <p className={styles.lead} style={{'--enter-index': 2}}>
            以 Odoo 开发为主，把用法和源码放在一起讲。也记一些 AI 与项目管理的东西。
          </p>
          <div className={styles.actions} style={{'--enter-index': 3}}>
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
        <div className={`${styles.mark} markEnter`}>
          <div className="markFloat">
            <img src={mark} alt="" width="1024" height="1024" loading="lazy" />
          </div>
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
  const ref = useReveal();

  return (
    <section className={styles.section}>
      <div ref={ref} className={`${styles.sectionInner} reveal`}>
        <SectionHeading>选读</SectionHeading>
        <ol className={`${styles.startList} revealList`}>
          {startHere.map((item, index) => (
            <li key={item.href} className="revealItem" style={{'--reveal-index': index}}>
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
  const ref = useReveal();

  return (
    <section className={styles.section}>
      <div ref={ref} className={`${styles.sectionInner} reveal`}>
        <SectionHeading>资质</SectionHeading>
        <ol className={`${styles.timeline} revealList`}>
          {credentials.map((item, index) => (
            <li key={item.name} className={`${styles.event} revealItem`} style={{'--reveal-index': index}}>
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
      description="Lucas 的笔记。以 Odoo 开发为主，把用法和源码放在一起讲。也记一些 AI 与项目管理的东西。">
      <main className={styles.page}>
        <HomepageHeader />
        <StartHere />
        <SiteActivity activity={activity} />
        <Credentials />
      </main>
    </Layout>
  );
}
