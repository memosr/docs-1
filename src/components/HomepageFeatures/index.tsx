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
        <strong>Autonomous Transaction Execution</strong> - An agent whose purpose is to act over resources that 
        its user wants financially secured in escrow. The execution agent transforms natural language instructions 
        into optimized blockchain transactions, providing supplementary data such as execution traces and internal 
        logs that detail the construction of proposed actions from user intent.
      </>
    ),
  },
  {
    title: 'Orion Agent',
    imageSrc: '/img/arbiter-icon.svg',
    color: '#ffffff',
    description: (
      <>
        <strong>Independent Transaction Verification</strong> - Orion is Nava's automated verification service 
        that provides independent transaction validation and approval within the execution escrow ecosystem. It 
        monitors blockchain events, validates transaction manifests, and provides autonomous oversight with 
        rigorous security analysis, intent verification, and compliance checks.
      </>
    ),
  },
  {
    title: 'Nava Chain',
    imageSrc: '/img/nava-chain-icon.svg',
    color: '#ffffff',
    description: (
      <>
        <strong>Purpose-Built Blockchain Network</strong> - A specialized blockchain designed to support the 
        Execution Escrow framework and provide infrastructure for AI verification services. The Nava Chain 
        enables secure, privacy-preserving communication between execution agents, verification services, and 
        escrow contracts with immutable ledger capabilities and crypto-economic security.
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
            Navalabs Architecture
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