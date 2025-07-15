import type {ReactNode} from 'react';
import clsx from 'clsx';
import useDocusaurusContext from '@docusaurus/useDocusaurusContext';
import Layout from '@theme/Layout';
import Heading from '@theme/Heading';

import styles from './about.module.css';

function AboutHeader() {
  return (
    <header className={clsx('hero', styles.aboutHero)}>
      <div className="container">
        <div className={styles.aboutContent}>
          <Heading as="h1" className={styles.aboutTitle}>
            About Navalabs
          </Heading>
          <p className={styles.aboutSubtitle}>
            Building the future of autonomous DeFi operations with AI-powered agents
          </p>
        </div>
      </div>
    </header>
  );
}

function CompanySection() {
  return (
    <section className={styles.companySection}>
      <div className="container">
        <div className={styles.sectionContent}>
          <Heading as="h2" className={styles.sectionTitle}>
            Our Mission
          </Heading>
          <p className={styles.missionText}>
            We're pioneering the next generation of DeFi infrastructure by combining cutting-edge AI 
            with battle-tested security protocols. Our dual-agent system transforms complex blockchain 
            operations into simple, natural language commands while maintaining institutional-grade security.
          </p>
        </div>
      </div>
    </section>
  );
}

function TeamSection() {
  const teamMembers = [
    {
      name: "Team Member",
      role: "Co-Founder & CEO",
      bio: "Leading the vision for autonomous DeFi operations",
      image: "/img/navalabs-author.png"
    },
    {
      name: "Team Member", 
      role: "Co-Founder & CTO",
      bio: "Architecting next-generation AI agent systems",
      image: "/img/navalabs-author.png"
    },
    {
      name: "Team Member",
      role: "Head of Engineering",
      bio: "Building scalable infrastructure for DeFi operations",
      image: "/img/navalabs-author.png"
    }
  ];

  return (
    <section className={styles.teamSection}>
      <div className="container">
        <div className={styles.sectionHeader}>
          <Heading as="h2" className={styles.sectionTitle}>
            Our Team
          </Heading>
          <p className={styles.sectionSubtitle}>
            Meet the experts building the future of DeFi automation
          </p>
        </div>
        
        <div className={styles.teamGrid}>
          {teamMembers.map((member, idx) => (
            <div key={idx} className={styles.teamCard}>
              <div className={styles.memberImageContainer}>
                <img 
                  src={member.image} 
                  alt={member.name}
                  className={styles.memberImage}
                />
              </div>
              <div className={styles.memberInfo}>
                <h3 className={styles.memberName}>{member.name}</h3>
                <p className={styles.memberRole}>{member.role}</p>
                <p className={styles.memberBio}>{member.bio}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function ContactSection() {
  return (
    <section className={styles.contactSection}>
      <div className="container">
        <div className={styles.contactContent}>
          <Heading as="h2" className={styles.sectionTitle}>
            Get in Touch
          </Heading>
          <p className={styles.contactText}>
            Ready to transform your DeFi operations? Let's discuss how Navalabs can help.
          </p>
          <div className={styles.contactButtons}>
            <a 
              href="mailto:contact@navalabs.ai" 
              className={clsx("button button--primary button--lg", styles.contactButton)}
            >
              Contact Us
            </a>
            <a 
              href="/docs" 
              className={clsx("button button--secondary button--lg", styles.contactButton)}
            >
              View Documentation
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}

export default function About(): ReactNode {
  const {siteConfig} = useDocusaurusContext();
  return (
    <Layout
      title="About Us"
      description="Learn about Navalabs and our mission to revolutionize DeFi with AI-powered autonomous agents.">
      <AboutHeader />
      <main>
        <CompanySection />
        <TeamSection />
        <ContactSection />
      </main>
    </Layout>
  );
} 