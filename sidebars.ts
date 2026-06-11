import type {SidebarsConfig} from '@docusaurus/plugin-content-docs';

const sidebars: SidebarsConfig = {
  documentationSidebar: [
    // Introduction
    {
      type: 'category',
      label: 'Introduction',
      collapsible: true,
      collapsed: false,
      items: [
        'introduction/what-is-nava',
        'introduction/architecture-overview',
        'introduction/execution-escrow',
        'introduction/guardian',
        'introduction/navachain',
        'introduction/key-terms',
      ],
    },

    // Guides
    {
      type: 'category',
      label: 'Guides',
      collapsible: true,
      collapsed: false,
      items: [
        'guides/quickstart',
        'guides/authentication',
        'guides/sdk-integration',
        {
          type: 'category',
          label: 'MCP Server',
          collapsible: true,
          collapsed: false,
          items: [
            'guides/mcp-server/local-stdio',
            'guides/mcp-server/remote-oauth',
          ],
        },
        {
          type: 'category',
          label: 'Skill Integration',
          collapsible: true,
          collapsed: false,
          items: [
            'guides/skill-integration/non-interactive',
            'guides/skill-integration/interactive',
          ],
        },
        'guides/nava-claw',
      ],
    },

    // Guardian
    {
      type: 'category',
      label: 'Guardian',
      collapsible: true,
      collapsed: false,
      items: [
        'guardian/overview',
        'guardian/extending-the-guardian',
        'guardian/validation-api',
      ],
    },

    // Network
    {
      type: 'category',
      label: 'Network',
      collapsible: true,
      collapsed: false,
      items: [
        'network/navachain',
        'network/contracts',
        'network/public-endpoints',
      ],
    },

    // API Reference
    {
      type: 'category',
      label: 'API Reference',
      collapsible: true,
      collapsed: false,
      items: [
        'api-reference/overview',
        'api-reference/authentication',
        'api-reference/transactions',
        'api-reference/account-management',
        'api-reference/environment-variables',
      ],
    },
  ],
};

export default sidebars;
