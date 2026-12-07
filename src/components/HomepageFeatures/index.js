import Link from '@docusaurus/Link';
import Heading from '@theme/Heading';
import styles from './styles.module.css';

const shelves = [
  {
    title: 'Odoo',
    href: '/docs/odoo/',
    text: '模型、视图、字段与 Web 客户端。',
  },
  {
    title: 'Talk about AI',
    href: '/docs/GenAI/',
    text: '提示词，以及 AI 参与开发的流程。',
  },
  {
    title: '项目管理',
    href: '/docs/project_manager/',
    text: 'PMP、CSPM、PRINCE2 与经验教训。',
  },
];

export default function HomepageFeatures() {
  return (
    <section className={styles.shelves}>
      <div className={styles.inner}>
        <div className={styles.grid}>
          {shelves.map((shelf) => (
            <Link key={shelf.href} className={styles.card} to={shelf.href}>
              <Heading as="h3" className={styles.title}>
                {shelf.title}
              </Heading>
              <p className={styles.text}>{shelf.text}</p>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
