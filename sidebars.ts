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
    'intro/intro',

     // Whitepaper
     'intro/whitepaper',

    // Execution Escrow
    {
      type: 'category',
      label: 'Execution Escrow',
      collapsible: true,
      collapsed: false,
      items: [
        'execution-escrow/overview',
        'execution-escrow/execution-escrow',
        // Clients subcategory (all files are in integrations/clients/)
        {
          type: 'category',
          label: 'Integration Examples',
          collapsible: true,
          collapsed: false,
          items: [
            'execution-escrow/integrations/mcp-client-example',
            'execution-escrow/integrations/openai-integration',
            'execution-escrow/integrations/maiarai-integration',
          ],
        },
      ],
    },

    // Orion
    {
      type: 'category',
      label: 'Orion',
      collapsible: true,
      collapsed: false,
      items: [
        'orion/orion-navigator',
        //'orion/llm',
      ],
    },

    // Nava Chain
    {
      type: 'category',
      label: 'Nava Chain',
      collapsible: true,
      collapsed: false,
      items: [
        'nava-chain/chain-overview',
        //'nava-chain/contracts',
      ],
    },

            // API
            'api',
    
  ],
};

export default sidebars;