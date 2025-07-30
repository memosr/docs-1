import type {ReactNode} from 'react';
import clsx from 'clsx';
import Link from '@docusaurus/Link';
import useDocusaurusContext from '@docusaurus/useDocusaurusContext';
import Layout from '@theme/Layout';
import HomepageFeatures from '@site/src/components/HomepageFeatures';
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
              <span className={styles.titleMain}>Nava's Universal</span>
              <span className={styles.titleSub}>AI Control Layer</span>
            </Heading>
            <p className={styles.heroSubtitle}>
              Transform natural language into secure blockchain transactions with our dual-agent AI system
            </p>
            <div className={styles.heroDescription}>
              <p>
                Built for enterprise DeFi operations with cryptographic verification, 
                multisig security, and intelligent transaction routing. Deploy AI agents 
                that understand your intent and execute with precision.
              </p>
            </div>
            <div className={styles.heroButtons}>
              <Link
                className={clsx("button button--secondary button--lg", styles.ctaButton)}
                to="/docs/">
                View Documentation
              </Link>
            </div>
          </div>
          <div className={styles.heroVisual}>
            <div className={styles.heroCard}>
              <div className={styles.cardHeader}>
                <div className={styles.cardDots}>
                  <span></span>
                  <span></span>
                  <span></span>
                </div>
                <span className={styles.cardTitle}>AI Agent Console</span>
              </div>
              <div className={styles.cardContent}>
                <div className={styles.codeBlock}>
                  <span className={styles.comment}>// Natural language to DeFi</span>
                  <span className={styles.code}>agent.execute("Swap 1000 USDC for ETH")</span>
                  <span className={styles.success}>✓ Verified by Arbiter Agent</span>
                  <span className={styles.success}>✓ Transaction executed safely</span>
                </div>
              </div>
            </div>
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
