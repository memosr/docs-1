import type {ReactNode} from 'react';
import clsx from 'clsx';
import Heading from '@theme/Heading';
import Link from '@docusaurus/Link';
import styles from './styles.module.css';

type FeatureItem = {
  title: string;
  imageSrc: string;
  description: ReactNode;
  color: string;
  linkTo: string;
};

const FeatureList: FeatureItem[] = [
  {
    title: 'Execution Escrow',
    imageSrc: '/img/execution-agent-icon.svg',
    color: '#ffffff',
    linkTo: '/docs/execution-escrow/overview',
    description: (
      <>
        <strong>Our framework for securing financial transactions made by AI. </strong> 
        Use our SDK to seamlessly integegrate your agents with our protocol and learn more about how you can use execution escrow to secure their transactions.
      </>
    ),
  },
  {
    title: 'Orion Agents',
    imageSrc: '/img/arbiter-icon.svg',
    color: '#ffffff',
    linkTo: '/docs/orion/orion-navigator',
    description: (
      <>
        <strong>Our service for verifying the actions of AI agents in execution escrow. </strong> 
        Make use of Orion agents trained to secure the a range of financial actions or learn how to tailor one that fits your institutional requirements.
      </>
    ),
  },
  {
    title: 'Nava Chain',
    imageSrc: '/img/nava-chain-icon.svg',
    color: '#ffffff',
    linkTo: '/docs/nava-chain/chain-overview',
    description: (
      <>
        <strong>Our network purpose built for secure agent communication. </strong> 
        Learn more about the details of our network and how you can access it to secure the actions of your agents through the execution escrow protocol.
      </>
    ),
  },
];

function Feature({title, imageSrc, description, color, linkTo}: FeatureItem) {
  return (
    <Link to={linkTo} className={styles.featureCard}>
      <div className="text--center">
        <div className={styles.featureIconContainer} style={{'--feature-color': color} as React.CSSProperties}>
          <img src={imageSrc} className={styles.featureSvg} role="img" alt={title} />
        </div>
        <div className={styles.featureContent}>
          <Heading as="h3" className={styles.featureTitle}>{title}</Heading>
          <p className={styles.featureDescription}>{description}</p>
        </div>
      </div>
    </Link>
  );
}

export default function HomepageFeatures(): ReactNode {
  return (
    <section className={styles.features}>
      <div className="container">
        
        <div className={styles.featuresGrid}>
          {FeatureList.map((props, idx) => (
            <Feature key={idx} {...props} />
          ))}
        </div>
      </div>
    </section>
  );
}