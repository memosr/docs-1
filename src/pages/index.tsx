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
  
  // Debug function to test if click is working
  const handleButtonClick = (e: React.MouseEvent) => {
    console.log('Button clicked!', e);
    // Force navigation if Link component fails
    if (typeof window !== 'undefined') {
      window.location.href = '/docs';
    }
  };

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
              Built for enterprise DeFi operations with cryptographic verification, multisig security, and
              intelligent transaction routing.
            </p>
            <div className={styles.heroButtons}>
              {/* Try multiple approaches to ensure the button works */}
              
              {/* Method 1: Standard Docusaurus Link */}
              <Link
                className={clsx("button button--secondary button--lg", styles.ctaButton)}
                to="/docs"
                onClick={handleButtonClick}
                style={{
                  textDecoration: 'none !important',
                  cursor: 'pointer !important',
                  pointerEvents: 'auto !important',
                  position: 'relative',
                  zIndex: 9999,
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.5rem'
                }}
              >
                View Documentation
                <svg className={styles.buttonArrow} width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M9 18L15 12L9 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              </Link>
              
              {/* Method 2: Fallback with regular anchor tag (uncomment if Link doesn't work) */}
              {/*
              <a
                href="/docs"
                className={clsx("button button--secondary button--lg", styles.ctaButton)}
                style={{
                  textDecoration: 'none !important',
                  cursor: 'pointer !important',
                  position: 'relative',
                  zIndex: 9999,
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.5rem'
                }}
              >
                View Documentation
                <svg className={styles.buttonArrow} width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M9 18L15 12L9 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              </a>
              */}
              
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
                <span className={styles.cardTitle}>Terminal</span>
              </div>
              <div className={styles.cardContent}>
                <div className={styles.codeBlock}>
                  <div className={styles.terminalLine}>
                    <span className={styles.prompt}>$</span>
                    <span className={styles.command}> npm install @navalabs/execution-escrow</span>
                  </div>
                  <div className={styles.terminalLine}>
                    <span className={styles.output}>npm WARN deprecated package@1.0.0: This package is deprecated</span>
                  </div>
                  <div className={styles.terminalLine}>
                    <span className={styles.output}>added 127 packages, and audited 128 packages in 2.3s</span>
                  </div>
                  <div className={styles.terminalLine}>
                    <span className={styles.output}>found 0 vulnerabilities</span>
                  </div>
                  <div className={styles.terminalLine}>
                    <span className={styles.success}>✓ Installation complete</span>
                  </div>
                  <div className={styles.terminalLine}>
                    <span className={styles.success}>✓ Ready to deploy agents</span>
                  </div>
                  <div className={styles.terminalLine}>
                    <span className={styles.prompt}>$</span>
                    <span className={styles.cursor}>_</span>
                  </div>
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