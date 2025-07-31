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
      collapsed: false,
      items: [
        'components/concepts',
        'components/execution-escrow',
        'components/orion-navigator', 
        'components/verification-architecture',
      ],
    },
    
    // Quick Start
    'quick-start',
    
    // Integrations (independent category)
    {
      type: 'category',
      label: 'Integrations',
      collapsible: true,
      collapsed: true,
      items: [
        'integrations/integrations/maiarai-integration',
        'integrations/integrations/openai-integration',
      ],
    },
    
    // Clients (separate independent category)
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
  ],
};

export default sidebars;