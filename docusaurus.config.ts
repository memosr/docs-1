import type {Config} from '@docusaurus/types';
import type * as Preset from '@docusaurus/preset-classic';
import navaDarkTheme from './src/theme/prism-nava-dark';
import navaLightTheme from './src/theme/prism-nava-light';

const config: Config = {
  title: 'Nava Docs',
  tagline: 'AI-Powered DeFi Agents for Secure Blockchain Transactions',
  favicon: 'img/favicon.ico',

  future: {
    v4: true,
  },

  markdown: {
    mermaid: true,
  },

  themes: ['@docusaurus/theme-mermaid'],

  url: 'https://navalabs.github.io',
  baseUrl: '/',

  organizationName: 'navalabs-dev',
  projectName: 'nava-docs',

  onBrokenLinks: 'throw',
  onBrokenMarkdownLinks: 'warn',

  i18n: {
    defaultLocale: 'en',
    locales: ['en'],
  },

  plugins: [
    [
      require.resolve("@easyops-cn/docusaurus-search-local"),
      {
        hashed: true,
        language: ["en"],
        indexBlog: false,
        indexDocs: true,
        indexPages: false,
        docsRouteBasePath: '/docs',
        searchBarShortcutHint: false,
      },
    ],
  ],

  presets: [
    [
      'classic',
      {
        docs: {
          sidebarPath: './sidebars.ts',
          editUrl: 'https://github.com/navalabs-dev/nava-docs/edit/main',
          routeBasePath: '/', // Docs as homepage
        },
        blog: false, // Disabled
        theme: {
          customCss: './src/css/custom.css',
        },
      } satisfies Preset.Options,
    ],
  ],

  themeConfig: {
    image: 'img/nava-logomark.svg',
    colorMode: {
      defaultMode: 'dark',
      disableSwitch: false,
      respectPrefersColorScheme: false,
    },
    navbar: {
      title: '',
      logo: {
        alt: 'Nava Logo',
        src: 'img/nava-lockup.svg',
      },
      items: [
        {
          type: 'docSidebar',
          sidebarId: 'documentationSidebar',
          position: 'left',
          label: 'Documentation',
        },
      ],
    },
    footer: {
      style: 'dark',
      links: [
        {
          title: 'Docs',
          items: [
            {
              label: 'Documentation',
              to: '/',
            },
          ],
        },
        {
          title: 'External',
          items: [
            {
              label: 'X',
              href: 'https://x.com/naaborgs',
              target: '_self',
            },
            {
              label: 'GitHub',
              href: 'https://github.com/navalabs-dev',
              target: '_self',
            }
          ],
        },
      ],
      copyright: `Copyright © ${new Date().getFullYear()} Nava Labs`,
    },
    prism: {
      theme: navaLightTheme,
      darkTheme: navaDarkTheme,
    },
  } satisfies Preset.ThemeConfig,
};

export default config;
