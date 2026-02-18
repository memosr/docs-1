import type {ReactNode} from 'react';
import clsx from 'clsx';
import Link from '@docusaurus/Link';
import useDocusaurusContext from '@docusaurus/useDocusaurusContext';
import Layout from '@theme/Layout';
import HomepageFeatures from '@site/src/components/HomepageFeatures';
import TerminalDemo from '@site/src/components/TerminalDemo';
import Heading from '@theme/Heading';

import styles from './index.module.css';

function HomepageHeader() {
  const {siteConfig} = useDocusaurusContext();

  return (
    <header className={clsx('hero hero--primary', styles.heroBanner)}>
      <div className="container">
        <div className={styles.heroContent}>
          <div className={styles.heroText}>
            <Heading as="h1" className={styles.heroTitle}>
              <span className={styles.titleMain}>Nava's Controls for</span>
              <span className={styles.titleSub}>The AI Economy</span>
            </Heading>
            <p className={styles.heroSubtitle}>
              Transform natural language into verified actions with our execution escrow protocol.
              Our architecture lets you secure transactions across enterprise and consumer use cases alike.
            </p>
            <div className={styles.heroButtons}>
              <Link className={clsx(styles.ctaButton)} to="/docs">
                View Documentation
                <svg className={styles.buttonArrow} width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M9 18L15 12L9 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              </Link>
            </div>
          </div>
          <div className={styles.heroVisual}>
            <TerminalDemo />
          </div>
        </div>
      </div>
    </header>
  );
}

export default function Home(): ReactNode {
  const {siteConfig} = useDocusaurusContext();
  return (
    <Layout
      title={`${siteConfig.title} - AI-Powered DeFi Agents`}
      description="Transform natural language into secure blockchain transactions with our dual-agent AI system. Built for enterprise DeFi operations with cryptographic verification.">
      <HomepageHeader />
      <main>
        <HomepageFeatures />
      </main>
    </Layout>
  );
}