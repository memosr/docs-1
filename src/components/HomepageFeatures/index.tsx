import type {ReactNode} from 'react';
import clsx from 'clsx';
import Heading from '@theme/Heading';
import styles from './styles.module.css';

type FeatureItem = {
  title: string;
  imageSrc: string;
  description: ReactNode;
};

const FeatureList: FeatureItem[] = [
  {
    title: 'Execution Agent',
    imageSrc: '/img/navalabs-logo.png',
    description: (
      <>
        AI-powered agent that interprets natural language requests and generates 
        precise blockchain transactions for DeFi operations.
      </>
    ),
  },
  {
    title: 'Arbiter Agent',
    imageSrc: '/img/navalabs-logo.png',
    description: (
      <>
        Independent verification agent that ensures transaction security and 
        validates all operations before execution.
      </>
    ),
  },
  {
    title: 'Secure & Decentralized',
    imageSrc: '/img/navalabs-logo.png',
    description: (
      <>
        Built on Safe Global&apos;s multisig infrastructure with end-to-end encryption 
        and cryptographic verification for maximum security.
      </>
    ),
  },
];

function Feature({title, imageSrc, description}: FeatureItem) {
  return (
    <div className={clsx('col col--4')}>
      <div className="text--center">
        <img src={imageSrc} className={styles.featureSvg} role="img" alt={title} />
      </div>
      <div className="text--center padding-horiz--md">
        <Heading as="h3">{title}</Heading>
        <p>{description}</p>
      </div>
    </div>
  );
}

export default function HomepageFeatures(): ReactNode {
  return (
    <section className={styles.features}>
      <div className="container">
        <div className="row">
          {FeatureList.map((props, idx) => (
            <Feature key={idx} {...props} />
          ))}
        </div>
      </div>
    </section>
  );
}
