import { Layout } from 'vocs';

import { Footer, OutlineFooter } from '../components/DocsFooter';
import '../styles.css';

export default function MdxWrapper({ children }: Layout.Props) {
  return (
    <Layout>
      {children}
      <OutlineFooter />
      <Footer />
    </Layout>
  );
}
