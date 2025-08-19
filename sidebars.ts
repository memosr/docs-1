import type {SidebarsConfig} from '@docusaurus/plugin-content-docs';

/**
 * Creating a sidebar enables you to:
 - create an ordered group of docs
 - render a sidebar for each doc of that group
 - provide next/previous navigation

 The sidebars can be generated from the filesystem, or explicitly defined here.

 Create as many sidebars as you want.
 */
const sidebars: SidebarsConfig = {
  // Nava Platform documentation sidebar
  documentationSidebar: [
    // Intro (Glossy/Landing Page)
    'glossary',
    
    // Direct link to Architecture page
    'architecture/quick-explanation',
    
    // Nava Protocol Components
    {
      type: 'category',
      label: 'Nava Protocol Components',
      collapsible: true,
      collapsed: true,
      items: [
        'components/concepts',
        'components/execution-escrow',
        'components/orion-navigator', 
        'components/verification-architecture',
        'components/nava-chain',
      ],
    },
    
    // Quick Start
    'quick-start',
    
    // Integrations (main category)
    {
      type: 'category',
      label: 'Integrations',
      collapsible: true,
      collapsed: true,
      items: [
        // Clients subcategory (all files are in integrations/clients/)
        {
          type: 'category',
          label: 'Clients',
          collapsible: true,
          collapsed: true,
          items: [
            'integrations/clients/mcp-client-example',
            'integrations/clients/mcp-setup',
            'integrations/clients/openai-integration',
            'integrations/clients/maiarai-integration',
          ],
        },
        // Escrow Accounts subcategory (new files in integrations/escrow-accounts/)
        {
          type: 'category',
          label: 'Escrow Accounts',
          collapsible: true,
          collapsed: true,
          items: [
            'integrations/escrow-accounts/fireblocks-integration',
            'integrations/escrow-accounts/privy-integration',
            'integrations/escrow-accounts/safe-integration',
          ],
        },
      ],
    },
  ],
};

export default sidebars;