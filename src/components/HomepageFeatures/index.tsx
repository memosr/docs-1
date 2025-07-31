import type {ReactNode} from 'react';
import clsx from 'clsx';
import Heading from '@theme/Heading';
import styles from './styles.module.css';

type FeatureItem = {
  title: string;
  imageSrc: string;
  description: ReactNode;
  color: string;
};

const FeatureList: FeatureItem[] = [
  {
    title: 'Execution Agent',
    imageSrc: '/img/execution-agent-icon.svg',
    color: '#ffffff',
    description: (
      <>
        <strong>Autonomous Transaction Execution</strong> - Our execution agent transforms natural language 
        instructions into optimized blockchain transactions. The system handles complex multi-step operations 
        with intelligent gas management and seamless cross-protocol routing capabilities.
      </>
    ),
  },
  {
    title: 'Orion Agent',
    imageSrc: '/img/arbiter-icon.svg',
    color: '#ffffff',
    description: (
      <>
        <strong>Independent Transaction Verification</strong> - The Orion Agent provides comprehensive autonomous 
        oversight and validation before transaction execution. It performs rigorous security analysis, intent 
        verification, and compliance checks to ensure complete transaction safety and regulatory adherence.
      </>
    ),
  },
  {
    title: 'Security Infrastructure',
    imageSrc: '/img/security-icon.svg',
    color: '#ffffff',
    description: (
      <>
        <strong>Enterprise-Grade Security Framework</strong> - Our infrastructure is built with multi-signature 
        custody protocols, end-to-end encryption, and comprehensive audit trails. The system features hardware 
        security modules and institutional-grade key management for maximum asset protection.
      </>
    ),
  },
];

function Feature({title, imageSrc, description, color}: FeatureItem) {
  return (
    <div className={styles.featureCard}>
      <div className="text--center">
        <div className={styles.featureIconContainer} style={{'--feature-color': color} as React.CSSProperties}>
          <img src={imageSrc} className={styles.featureSvg} role="img" alt={title} />
        </div>
        <div className={styles.featureContent}>
          <Heading as="h3" className={styles.featureTitle}>{title}</Heading>
          <p className={styles.featureDescription}>{description}</p>
        </div>
      </div>
    </div>
  );
}

export default function HomepageFeatures(): ReactNode {
  return (
    <section className={styles.features}>
      <div className="container">
        <div className={styles.sectionHeader}>
          <Heading as="h2" className={styles.sectionTitle}>
            <span className="gradient-text">Navalabs Architecture</span>
          </Heading>
          <p className={styles.sectionSubtitle}>
            Enterprise-grade infrastructure powering next-generation financial operations
          </p>
          <div className={styles.sectionDivider}>
            <div className={styles.dividerLine}></div>
            <div className={styles.dividerDot}></div>
            <div className={styles.dividerLine}></div>
          </div>
        </div>
        <div className={styles.featuresGrid}>
          {FeatureList.map((props, idx) => (
            <Feature key={idx} {...props} />
          ))}
        </div>
      </div>
    </section>
  );
}
