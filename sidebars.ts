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
    'index',
    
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
        // Clients subcategory (all files are in integrations/clints/)
        {
          type: 'category',
          label: 'Clients',
          collapsible: true,
          collapsed: true,
          items: [
            'integrations/clints/mcp-client-example',
            'integrations/clints/mcp-setup',
          ],
        },
        // Escrow Accounts subcategory (new files in integrations/escrow-accounts/)
        {
          type: 'category',
          label: 'Escrow Accounts',
          collapsible: true,
          collapsed: true,
          items: [
            'integrations/escrow-accounts/openai-integration',
            'integrations/escrow-accounts/maiarai-integration',
            'integrations/escrow-accounts/fireblocks-integration',
            'integrations/escrow-accounts/privy-integration',
            'integrations/escrow-accounts/safe-integration',
          ],
        },
      ],
    },

    // Backend Services
    {
      type: 'category',
      label: 'Backend Services',
      collapsible: true,
      collapsed: true,
      items: [
        'services/nava-service/overview',
        'services/nava-service/setup',
        'services/nava-service/configuration',
        'services/nava-service/authentication',
        'services/nava-service/api',
        'services/nava-service/v2-user-management',
        'services/nava-service/api-examples',
        'services/nava-service/api-keys',
        'services/nava-service/troubleshooting',
      ],
    },
  ],
};

export default sidebars;