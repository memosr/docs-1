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
  // Manually defined documentation sidebar
  documentationSidebar: [
    'index',
    {
      type: 'category',
      label: 'Getting Started',
      collapsible: true,
      collapsed: false,
      items: [
        'getting-started/introduction',
        'getting-started/installation',
        'getting-started/quick-start',
        'getting-started/configuration',
      ],
    },
    {
      type: 'category',
      label: 'Agents',
      collapsible: true,
      collapsed: false,
      items: [
        {
          type: 'category',
          label: 'Execution Agent',
          collapsible: true,
          collapsed: true,
          items: [
            'execution-agent/overview',
            'execution-agent/execution-escrow',
            'execution-agent/configuration',
            'execution-agent/usage',
          ],
        },
        {
          type: 'category',
          label: 'Arbiter Agent',
          collapsible: true,
          collapsed: true,
          items: [
            'arbiter-agent/overview',
            'arbiter-agent/escrow',
            'arbiter-agent/configuration',
            'arbiter-agent/usage',
          ],
        },
      ],
    },
    {
      type: 'category',
      label: 'API Reference',
      collapsible: true,
      collapsed: true,
      items: [
        'api/overview',
        {
          type: 'category',
          label: 'Execution API',
          items: ['api/execution/endpoints', 'api/execution/models'],
        },
        {
          type: 'category',
          label: 'Arbiter API',
          items: ['api/arbiter/endpoints', 'api/arbiter/models'],
        },
        {
          type: 'category',
          label: 'SDK',
          items: ['api/sdk/javascript', 'api/sdk/python', 'api/sdk/typescript'],
        },
        {
          type: 'category',
          label: 'Webhooks',
          items: ['api/webhooks/events', 'api/webhooks/setup'],
        },
      ],
    },
    {
      type: 'category',
      label: 'Integration',
      collapsible: true,
      collapsed: true,
      items: [
        'integration/overview',
        'integration/web3-frameworks',
        'integration/safe',
        'integration/networks',
        'integration/testing',
      ],
    },
    {
      type: 'category',
      label: 'Examples',
      collapsible: true,
      collapsed: true,
      items: [
        'examples/overview',
        'examples/basic-transactions',
        'examples/defi-operations',
        'examples/advanced-workflows',
        'examples/error-handling',
      ],
    },
    {
      type: 'category',
      label: 'Security',
      collapsible: true,
      collapsed: true,
      items: [
        'security/overview',
        'security/cryptography',
        'security/best-practices',
        'security/threats',
        'security/audit',
      ],
    },
  ],
};

export default sidebars;
