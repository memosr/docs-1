import { Changelog } from 'vocs/config'

const releases = [
  {
    version: 'docs-2026-07',
    title: 'Interactive Developer Preview documentation',
    date: '2026-07-22T00:00:00.000Z',
    body: [
      'Added generated OpenAPI references for Nava Guardian and Nava Gateway.',
      '',
      'Added policy-check, verdict-handling, and payment-flow explorers that run entirely in the browser.',
      '',
      'Connected guide snippets to runnable examples and added copyable prompts for agent-assisted integration.',
    ].join('\n'),
    url: '/changelog',
    prerelease: true,
  },
]

export const docsChangelog = Changelog.from({
  type: 'nava-docs',
  async fetch(options = {}) {
    return releases.slice(0, options.limit ?? releases.length)
  },
})
