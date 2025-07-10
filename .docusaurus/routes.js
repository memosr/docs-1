import React from 'react';
import ComponentCreator from '@docusaurus/ComponentCreator';

export default [
  {
    path: '/__docusaurus/debug',
    component: ComponentCreator('/__docusaurus/debug', '5ff'),
    exact: true
  },
  {
    path: '/__docusaurus/debug/config',
    component: ComponentCreator('/__docusaurus/debug/config', '5ba'),
    exact: true
  },
  {
    path: '/__docusaurus/debug/content',
    component: ComponentCreator('/__docusaurus/debug/content', 'a2b'),
    exact: true
  },
  {
    path: '/__docusaurus/debug/globalData',
    component: ComponentCreator('/__docusaurus/debug/globalData', 'c3c'),
    exact: true
  },
  {
    path: '/__docusaurus/debug/metadata',
    component: ComponentCreator('/__docusaurus/debug/metadata', '156'),
    exact: true
  },
  {
    path: '/__docusaurus/debug/registry',
    component: ComponentCreator('/__docusaurus/debug/registry', '88c'),
    exact: true
  },
  {
    path: '/__docusaurus/debug/routes',
    component: ComponentCreator('/__docusaurus/debug/routes', '000'),
    exact: true
  },
  {
    path: '/blog',
    component: ComponentCreator('/blog', '0c5'),
    exact: true
  },
  {
    path: '/blog/archive',
    component: ComponentCreator('/blog/archive', '182'),
    exact: true
  },
  {
    path: '/blog/authors',
    component: ComponentCreator('/blog/authors', '0b7'),
    exact: true
  },
  {
    path: '/blog/authors/template',
    component: ComponentCreator('/blog/authors/template', 'c69'),
    exact: true
  },
  {
    path: '/blog/tags',
    component: ComponentCreator('/blog/tags', '287'),
    exact: true
  },
  {
    path: '/blog/tags/template',
    component: ComponentCreator('/blog/tags/template', '5fa'),
    exact: true
  },
  {
    path: '/blog/template-blog-post',
    component: ComponentCreator('/blog/template-blog-post', '6da'),
    exact: true
  },
  {
    path: '/markdown-page',
    component: ComponentCreator('/markdown-page', '3d7'),
    exact: true
  },
  {
    path: '/docs',
    component: ComponentCreator('/docs', '8cd'),
    routes: [
      {
        path: '/docs',
        component: ComponentCreator('/docs', 'd6b'),
        routes: [
          {
            path: '/docs',
            component: ComponentCreator('/docs', 'a27'),
            routes: [
              {
                path: '/docs/',
                component: ComponentCreator('/docs/', 'd56'),
                exact: true,
                sidebar: "documentationSidebar"
              },
              {
                path: '/docs/arbiter-agent/escrow',
                component: ComponentCreator('/docs/arbiter-agent/escrow', 'ad6'),
                exact: true,
                sidebar: "documentationSidebar"
              },
              {
                path: '/docs/execution-agent/escrow',
                component: ComponentCreator('/docs/execution-agent/escrow', '502'),
                exact: true,
                sidebar: "documentationSidebar"
              }
            ]
          }
        ]
      }
    ]
  },
  {
    path: '/',
    component: ComponentCreator('/', 'e5f'),
    exact: true
  },
  {
    path: '*',
    component: ComponentCreator('*'),
  },
];
