import type {SidebarsConfig} from '@docusaurus/plugin-content-docs';

// This runs in Node.js - Don't use client-side code here (browser APIs, JSX...)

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
    'index',
    'getting-started/introduction',
    'quick-start',
          {
        type: 'category',
        label: 'Nava Platform',
        collapsible: true,
        collapsed: false,
        items: [
        'library/verification-architecture',
        'library/orion-navigator',
        'library/execution-escrow',
        'library/concepts',
      ],
    },
    {
      type: 'category',
      label: 'Framework Integrations',
      collapsible: true,
      collapsed: true,
      items: [
        'examples/openai-integration',
        'examples/maiarai-integration',
        'examples/mcp-client-example',
        'integration/mcp-setup',
      ],
    },
    

  ],
};

export default sidebars;
